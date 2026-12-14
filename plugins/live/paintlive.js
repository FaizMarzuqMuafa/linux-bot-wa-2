import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:paintlive",
  commands: ["paintlive", "paint", "gambarlive", "drawlive"],
  execute: createXeryuuFeatureAdapter({
    name: "paintlive",
    commands: ["paintlive", "paint", "gambarlive", "drawlive"],
    sourceFile: "live/paintlive.js",
  }),
};
