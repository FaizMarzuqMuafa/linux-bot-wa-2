import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratpatrick",
  commands: ["bratpatrick"],
  execute: createXeryuuFeatureAdapter({
    name: "bratpatrick",
    commands: ["bratpatrick"],
    sourceFile: "sticker/bratpatrick.js",
  }),
};
