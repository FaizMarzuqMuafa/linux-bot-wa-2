import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:rules",
  commands: ["rules", "delrules", "hapusrules"],
  execute: createXeryuuFeatureAdapter({
    name: "rules",
    commands: ["rules", "delrules", "hapusrules"],
    sourceFile: "group/rules.js",
  }),
};
