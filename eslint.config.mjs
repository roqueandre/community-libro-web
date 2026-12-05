// @ts-check
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['.vite/', 'out/', 'dist/', 'node_modules/', 'docs/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // Processo principal, preload e arquivos de configuração rodam em Node.
    files: [
      'src/main.ts',
      'src/main/**/*.ts',
      'src/preload.ts',
      '*.mts',
      '*.mjs',
    ],
    languageOptions: { globals: globals.node },
  },
  {
    // Interface: roda no navegador, sem acesso ao Node.
    files: ['src/renderer.ts', 'src/renderer/**/*.ts'],
    languageOptions: { globals: globals.browser },
  },
  // Desliga regras de estilo que conflitam com o Prettier (deve ficar por último).
  prettier,
);
