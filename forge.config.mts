import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { MakerDeb } from '@electron-forge/maker-deb';
import { MakerRpm } from '@electron-forge/maker-rpm';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { AutoUnpackNativesPlugin } from '@electron-forge/plugin-auto-unpack-natives';
import { FuseV1Options, FuseVersion } from '@electron/fuses';
import { cp, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';

/**
 * Módulos nativos marcados como `external` em vite.main.config.mts.
 * O plugin do Vite não leva node_modules para o pacote, então eles são
 * copiados no hook packageAfterCopy.
 */
const NATIVE_MODULES = ['better-sqlite3'];

/** Copia o módulo com apenas o binário pré-compilado da plataforma alvo. */
async function copyNativeModule(
  name: string,
  buildPath: string,
  platform: string,
  arch: string,
): Promise<void> {
  const src = path.resolve('node_modules', name);
  const dest = path.join(buildPath, 'node_modules', name);
  await mkdir(path.join(dest, 'prebuilds'), { recursive: true });
  await cp(path.join(src, 'package.json'), path.join(dest, 'package.json'));
  await cp(path.join(src, 'lib'), path.join(dest, 'lib'), { recursive: true });

  // Ex.: win32-x64.node; no Linux também linuxmusl-x64.node.
  const wanted = [`${platform}-${arch}.node`, `${platform}musl-${arch}.node`];
  const prebuilds = (await readdir(path.join(src, 'prebuilds'))).filter((f) =>
    wanted.includes(f),
  );
  if (prebuilds.length === 0) {
    throw new Error(
      `${name}: não há binário pré-compilado para ${platform}-${arch}`,
    );
  }
  for (const file of prebuilds) {
    await cp(
      path.join(src, 'prebuilds', file),
      path.join(dest, 'prebuilds', file),
    );
  }
}

const config: ForgeConfig = {
  packagerConfig: {
    asar: true,
  },
  rebuildConfig: {},
  hooks: {
    packageAfterCopy: async (
      _config,
      buildPath,
      _electronVersion,
      platform,
      arch,
    ) => {
      for (const name of NATIVE_MODULES) {
        await copyNativeModule(name, buildPath, platform, arch);
      }
    },
  },
  makers: [
    new MakerSquirrel({}),
    new MakerZIP({}, ['darwin']),
    new MakerRpm({}),
    new MakerDeb({}),
  ],
  plugins: [
    new VitePlugin({
      // `build` can specify multiple entry builds, which can be Main process, Preload scripts, Worker process, etc.
      // If you are familiar with Vite configuration, it will look really familiar.
      build: [
        {
          // `entry` is just an alias for `build.lib.entry` in the corresponding file of `config`.
          entry: 'src/main.ts',
          config: 'vite.main.config.mts',
          target: 'main',
        },
        {
          entry: 'src/preload.ts',
          config: 'vite.preload.config.mts',
          target: 'preload',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.renderer.config.mts',
        },
      ],
    }),
    // Tira os binários .node de dentro do app.asar (não carregam de lá).
    new AutoUnpackNativesPlugin({}),
    // Fuses are used to enable/disable various Electron functionality
    // at package time, before code signing the application
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};

export default config;
