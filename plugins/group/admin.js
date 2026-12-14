import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kick",
  commands: ["kick", "tendang", "tambah", "promote", "jadiadmin", "demote", "turunadmin"],
  execute: createXeryuuFeatureAdapter({
    name: "kick",
    commands: ["kick", "tendang", "tambah", "promote", "jadiadmin", "demote", "turunadmin"],
    sourceFile: "group/admin.js",
  }),
};
