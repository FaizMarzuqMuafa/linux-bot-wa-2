import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratgojo",
  commands: ["bratgojo"],
  execute: createXeryuuFeatureAdapter({
    name: "bratgojo",
    commands: ["bratgojo"],
    sourceFile: "sticker/bratgojo.js",
  }),
};
