import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: '/finobra/',
  build: {
    rollupOptions: {
      input: {
        estudio: resolve(__dirname, 'estudio.html'),
        presentacion: resolve(__dirname, 'presentacion.html'),
        roadmap: resolve(__dirname, 'roadmap.html'),
      },
    },
  },
});
