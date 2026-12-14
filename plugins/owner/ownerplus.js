import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:botstat",
  commands: ["botstat", "statbot", "statusbot", "listowner", "unbanchat", "listbanchat", "leavegc", "keluargc", "pesan", "kirimpesan", "resetgrupset"],
  execute: createXeryuuFeatureAdapter({
    name: "botstat",
    commands: ["botstat", "statbot", "statusbot", "listowner", "unbanchat", "listbanchat", "leavegc", "keluargc", "pesan", "kirimpesan", "resetgrupset"],
    sourceFile: "owner/ownerplus.js",
  }),
};
