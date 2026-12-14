import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:clanraid",
  commands: ["clanraid", "raid", "raidhit", "serangraid", "raidtop"],
  execute: createXeryuuFeatureAdapter({
    name: "clanraid",
    commands: ["clanraid", "raid", "raidhit", "serangraid", "raidtop"],
    sourceFile: "rpg/rpgclanraid.js",
  }),
};
