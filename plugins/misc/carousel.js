import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:carousel",
  commands: ["carousel", "cards", "slidecard", "carouselbtn"],
  execute: createXeryuuFeatureAdapter({
    name: "carousel",
    commands: ["carousel", "cards", "slidecard", "carouselbtn"],
    sourceFile: "main/carousel.js",
  }),
};
