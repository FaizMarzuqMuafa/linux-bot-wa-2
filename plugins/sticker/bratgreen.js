import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratgreen",
  commands: ["bratgreen", "brat2"],
  execute: createXeryuuFeatureAdapter({
    name: "bratgreen",
    commands: ["bratgreen", "brat2"],
    sourceFile: "sticker/bratgreen.js",
  }),
};
