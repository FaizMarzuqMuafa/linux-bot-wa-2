import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:acc",
  commands: ["pendaftar", "hapusreg", "unreg", "listuser"],
  execute: createXeryuuFeatureAdapter({
    name: "acc",
    commands: ["pendaftar", "hapusreg", "unreg", "listuser"],
    sourceFile: "owner/regowner.js",
  }),
};
