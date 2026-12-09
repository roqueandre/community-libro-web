import { defineConfig } from 'vite';

// https://vitejs.dev/config
export default defineConfig({
  build: {
    rollupOptions: {
      // Módulo nativo: não pode ser empacotado pelo Vite; é carregado de node_modules.
      external: ['better-sqlite3'],
    },
  },
});
