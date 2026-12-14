import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:note",
  commands: ["note", "addnote", "listnote", "delnote", "catatgrup", "hapusnote"],
  execute: createXeryuuFeatureAdapter({
    name: "note",
    commands: ["note", "addnote", "listnote", "delnote", "catatgrup", "hapusnote"],
    sourceFile: "group/note.js",
  }),
};
