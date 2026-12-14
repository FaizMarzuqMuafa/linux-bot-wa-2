import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratanime",
  commands: ["bratanime"],
  execute: createXeryuuFeatureAdapter({
    name: "bratanime",
    commands: ["bratanime"],
    sourceFile: "sticker/bratanime.js",
  }),
};
