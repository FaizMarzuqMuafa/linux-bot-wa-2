import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:fbdl",
  commands: ["fbdl", "facebookdl", "fbdown", "fbvideo"],
  execute: createXeryuuFeatureAdapter({
    name: "fbdl",
    commands: ["fbdl", "facebookdl", "fbdown", "fbvideo"],
    sourceFile: "unduh/fbdl.js",
  }),
};
