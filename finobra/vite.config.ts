import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  base: '/finobra/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        estudio: resolve(__dirname, 'estudio.html'),
        presentacion: resolve(__dirname, 'presentacion.html'),
        roadmap: resolve(__dirname, 'roadmap.html'),
        landing: resolve(__dirname, 'landing.html'),
        preview: resolve(__dirname, 'preview.html'),
        propuesta: resolve(__dirname, 'propuesta.html'),
        propuesta11: resolve(__dirname, 'propuesta1.1.html'),
        propuesta12: resolve(__dirname, 'propuesta1.2.html'),
        propuesta13: resolve(__dirname, 'propuesta1.3.html'),
        propuesta14: resolve(__dirname, 'propuesta1.4.html'),
        propuesta15: resolve(__dirname, 'propuesta1.5.html'),
        propuesta16: resolve(__dirname, 'propuesta1.6.html'),
        contrato: resolve(__dirname, 'contrato.html'),
      },
    },
  },
});
