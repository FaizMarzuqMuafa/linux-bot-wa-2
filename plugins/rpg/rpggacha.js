import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:summon",
  commands: ["summon", "gacha", "companion", "setcompanion", "setwaifu"],
  execute: createXeryuuFeatureAdapter({
    name: "summon",
    commands: ["summon", "gacha", "companion", "setcompanion", "setwaifu"],
    sourceFile: "rpg/rpggacha.js",
  }),
};
