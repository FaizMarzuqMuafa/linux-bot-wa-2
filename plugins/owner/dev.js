import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:dev",
  commands: ["dev", "adduang", "kurangiuang", "setuang", "addexp", "setlevel", "addlevel", "addpts", "addenergi", "delenergi", "setenergi", "energiinf", "fullheal", "resetcd", "additem", "delitem", "listitem", "cekuser", "xpgrup", "setlevelgrup", "listprem", "spawnboss", "devlog"],
  execute: createXeryuuFeatureAdapter({
    name: "dev",
    commands: ["dev", "adduang", "kurangiuang", "setuang", "addexp", "setlevel", "addlevel", "addpts", "addenergi", "delenergi", "setenergi", "energiinf", "fullheal", "resetcd", "additem", "delitem", "listitem", "cekuser", "xpgrup", "setlevelgrup", "listprem", "spawnboss", "devlog"],
    sourceFile: "owner/dev.js",
  }),
};
