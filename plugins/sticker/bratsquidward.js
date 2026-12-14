import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratsquidward",
  commands: ["bratsquidward"],
  execute: createXeryuuFeatureAdapter({
    name: "bratsquidward",
    commands: ["bratsquidward"],
    sourceFile: "sticker/bratsquidward.js",
  }),
};
