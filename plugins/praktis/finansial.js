import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:thr",
  commands: ["thr", "laba", "untung", "labarugi"],
  execute: createXeryuuFeatureAdapter({
    name: "thr",
    commands: ["thr", "laba", "untung", "labarugi"],
    sourceFile: "praktis/finansial.js",
  }),
};
