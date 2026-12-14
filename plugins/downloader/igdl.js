import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:igdl",
  commands: ["igdl", "instagramdl", "instagram", "reels", "igreels", "igvideo", "igfoto"],
  execute: createXeryuuFeatureAdapter({
    name: "igdl",
    commands: ["igdl", "instagramdl", "instagram", "reels", "igreels", "igvideo", "igfoto"],
    sourceFile: "unduh/igdl.js",
  }),
};
