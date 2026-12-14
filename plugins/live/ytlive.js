import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ytlive",
  commands: ["ytlive", "youtubelive"],
  execute: createXeryuuFeatureAdapter({
    name: "ytlive",
    commands: ["ytlive", "youtubelive"],
    sourceFile: "live/ytlive.js",
  }),
};
