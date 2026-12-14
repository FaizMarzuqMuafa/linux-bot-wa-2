import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ringkasgrup",
  commands: ["ringkasgrup", "gcringkas"],
  execute: createXeryuuFeatureAdapter({
    name: "ringkasgrup",
    commands: ["ringkasgrup", "gcringkas"],
    sourceFile: "group/gcplus.js",
  }),
};
