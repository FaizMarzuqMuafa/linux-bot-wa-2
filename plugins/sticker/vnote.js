import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:vnote",
  commands: ["vnote", "jadibulat", "circlevid"],
  execute: createXeryuuFeatureAdapter({
    name: "vnote",
    commands: ["vnote", "jadibulat", "circlevid"],
    sourceFile: "sticker/vnote.js",
  }),
};
