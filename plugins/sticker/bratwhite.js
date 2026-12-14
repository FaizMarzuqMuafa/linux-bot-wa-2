import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratwhite",
  commands: ["bratwhite"],
  execute: createXeryuuFeatureAdapter({
    name: "bratwhite",
    commands: ["bratwhite"],
    sourceFile: "sticker/bratwhite.js",
  }),
};
