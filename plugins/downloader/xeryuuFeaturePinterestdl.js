import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pinterestdl",
  commands: ["pinterestvideo", "pinterestimg"],
  execute: createXeryuuFeatureAdapter({
    name: "pinterestdl",
    commands: ["pinterestvideo", "pinterestimg"],
    sourceFile: "unduh/pinterestdl.js",
  }),
};
