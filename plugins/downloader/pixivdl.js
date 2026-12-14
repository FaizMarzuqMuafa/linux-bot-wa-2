import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pixivdl",
  commands: ["pixivdl"],
  execute: createXeryuuFeatureAdapter({
    name: "pixivdl",
    commands: ["pixivdl"],
    sourceFile: "unduh/pixivdl.js",
  }),
};
