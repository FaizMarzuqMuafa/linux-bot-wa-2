import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:mustahil",
  commands: ["mustahil"],
  execute: createXeryuuFeatureAdapter({
    name: "mustahil",
    commands: ["mustahil"],
    sourceFile: "ajaib/mustahil.js",
  }),
};
