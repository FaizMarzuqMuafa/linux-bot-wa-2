import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:fancy",
  commands: ["gayahuruf", "fonts", "hurufkeren", "stylish"],
  execute: createXeryuuFeatureAdapter({
    name: "fancy",
    commands: ["gayahuruf", "fonts", "hurufkeren", "stylish"],
    sourceFile: "tools/fancytext.js",
  }),
};
