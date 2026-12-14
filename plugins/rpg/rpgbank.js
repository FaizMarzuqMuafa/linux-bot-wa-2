import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bank",
  commands: ["bank", "setor", "tarikbank", "wd", "saldobank", "bankrpg"],
  execute: createXeryuuFeatureAdapter({
    name: "bank",
    commands: ["bank", "setor", "tarikbank", "wd", "saldobank", "bankrpg"],
    sourceFile: "rpg/rpgbank.js",
  }),
};
