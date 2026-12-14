import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratgojovid",
  commands: ["bratgojovid"],
  execute: createXeryuuFeatureAdapter({
    name: "bratgojovid",
    commands: ["bratgojovid"],
    sourceFile: "sticker/bratgojovid.js",
  }),
};
