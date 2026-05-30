import {defineConfig} from 'vite';
import motionCanvas from '@motion-canvas/vite-plugin';

// @ts-expect-error — default export interop
const plugin = motionCanvas.default ?? motionCanvas;

export default defineConfig({
  plugins: [
    plugin({
      project: './src/project.ts',
    }),
  ],
});
