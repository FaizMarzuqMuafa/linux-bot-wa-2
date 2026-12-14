import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:packing",
  commands: ["packing", "laut"],
  execute: createXeryuuFeatureAdapter({
    name: "packing",
    commands: ["packing", "laut"],
    sourceFile: "praktis/packing.js",
  }),
};
