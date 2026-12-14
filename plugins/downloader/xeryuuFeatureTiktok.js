import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tiktok",
  commands: ["ttdl", "tiktokdl"],
  execute: createXeryuuFeatureAdapter({
    name: "tiktok",
    commands: ["ttdl", "tiktokdl"],
    sourceFile: "unduh/tiktok.js",
  }),
};
