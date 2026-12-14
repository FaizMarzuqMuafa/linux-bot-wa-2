import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:town",
  commands: ["town", "kota", "smith", "tempa", "enhance", "merchant", "pedagang", "mbuy", "blessing", "berkah", "bounty", "rumor", "gamble", "dice", "bestiary", "lore"],
  execute: createXeryuuFeatureAdapter({
    name: "town",
    commands: ["town", "kota", "smith", "tempa", "enhance", "merchant", "pedagang", "mbuy", "blessing", "berkah", "bounty", "rumor", "gamble", "dice", "bestiary", "lore"],
    sourceFile: "rpg/rpgtown.js",
  }),
};
