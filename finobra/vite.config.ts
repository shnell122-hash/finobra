import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        estudio: resolve(__dirname, 'finobra-estudio.html'),
        presentacion: resolve(__dirname, 'finobra-presentacion.html'),
        roadmap: resolve(__dirname, 'roadmap.html'),
      },
    },
  },
});
