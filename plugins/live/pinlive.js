import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pinlive",
  commands: ["pinlive", "pintrst"],
  execute: createXeryuuFeatureAdapter({
    name: "pinlive",
    commands: ["pinlive", "pintrst"],
    sourceFile: "live/pinlive.js",
  }),
};
