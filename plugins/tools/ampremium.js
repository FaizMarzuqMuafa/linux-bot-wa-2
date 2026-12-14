import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ampremium",
  commands: ["ampremium", "amprem", "alightprem", "amp"],
  execute: createXeryuuFeatureAdapter({
    name: "ampremium",
    commands: ["ampremium", "amprem", "alightprem", "amp"],
    sourceFile: "tools/ampremium.js",
  }),
};
