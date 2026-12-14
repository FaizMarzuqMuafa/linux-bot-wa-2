import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:fakta",
  commands: ["fakta", "pantun", "bijak", "receh"],
  execute: createXeryuuFeatureAdapter({
    name: "fakta",
    commands: ["fakta", "pantun", "bijak", "receh"],
    sourceFile: "fun/kata.js",
  }),
};
