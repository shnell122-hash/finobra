import {makeProject} from '@motion-canvas/core';
// Vite ?scene query: transforms the module into FullSceneDescription
// @ts-expect-error — Motion Canvas ?scene import handled by vite-plugin
import finobra from './scenes/finobra-main?scene';

export default makeProject({
  scenes: [finobra],
});
