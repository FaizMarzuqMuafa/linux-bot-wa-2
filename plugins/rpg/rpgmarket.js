import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pasar",
  commands: ["pasar", "market", "mp", "jualpasar", "listing", "belipasar", "batalpasar", "pasarku"],
  execute: createXeryuuFeatureAdapter({
    name: "pasar",
    commands: ["pasar", "market", "mp", "jualpasar", "listing", "belipasar", "batalpasar", "pasarku"],
    sourceFile: "rpg/rpgmarket.js",
  }),
};
