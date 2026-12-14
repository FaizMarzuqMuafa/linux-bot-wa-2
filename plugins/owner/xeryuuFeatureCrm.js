import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:crm",
  commands: ["run"],
  execute: createXeryuuFeatureAdapter({
    name: "crm",
    commands: ["run"],
    sourceFile: "owner/crm.js",
  }),
};
