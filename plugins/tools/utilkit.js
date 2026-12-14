import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:utilkit",
  commands: ["utilkit"],
  execute: createXeryuuFeatureAdapter({
    name: "utilkit",
    commands: ["utilkit"],
    sourceFile: "tools/utilkit.js",
  }),
};
