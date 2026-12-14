import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:coinflip",
  commands: ["rpgslot", "lemparkoin", "slotrpg", "curi"],
  execute: createXeryuuFeatureAdapter({
    name: "coinflip",
    commands: ["rpgslot", "lemparkoin", "slotrpg", "curi"],
    sourceFile: "rpg/rpgcrime.js",
  }),
};
