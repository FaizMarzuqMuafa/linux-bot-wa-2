import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:sembunyi",
  commands: ["sembunyi", "ungkap", "bisik", "intip"],
  execute: createXeryuuFeatureAdapter({
    name: "sembunyi",
    commands: ["sembunyi", "ungkap", "bisik", "intip"],
    sourceFile: "ajaib/rahasia.js",
  }),
};
