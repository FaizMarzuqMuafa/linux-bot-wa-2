import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:outline",
  commands: ["outline", "garistepi", "bordersticker", "stikertepi"],
  execute: createXeryuuFeatureAdapter({
    name: "outline",
    commands: ["outline", "garistepi", "bordersticker", "stikertepi"],
    sourceFile: "sticker/outline.js",
  }),
};
