import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratimg",
  commands: ["brattext"],
  execute: createXeryuuFeatureAdapter({
    name: "bratimg",
    commands: ["brattext"],
    sourceFile: "sticker/bratimg.js",
  }),
};
