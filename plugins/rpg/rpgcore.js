import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:rpgstart",
  commands: ["rpgstart", "daftarrpg", "rpgdaftar", "status", "rpgcard", "rankinfo", "addstat", "statpoint", "changeclass", "gantiklas", "classlist", "kelas", "rpgmenu", "resetrpg"],
  execute: createXeryuuFeatureAdapter({
    name: "rpgstart",
    commands: ["rpgstart", "daftarrpg", "rpgdaftar", "status", "rpgcard", "rankinfo", "addstat", "statpoint", "changeclass", "gantiklas", "classlist", "kelas", "rpgmenu", "resetrpg"],
    sourceFile: "rpg/rpgcore.js",
  }),
};
