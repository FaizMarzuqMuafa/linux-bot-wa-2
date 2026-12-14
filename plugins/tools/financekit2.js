import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:financekit2",
  commands: ["financekit2"],
  execute: createXeryuuFeatureAdapter({
    name: "financekit2",
    commands: ["financekit2"],
    sourceFile: "tools/financekit2.js",
  }),
};
