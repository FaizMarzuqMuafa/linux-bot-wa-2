import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:hunt",
  commands: ["jelajah", "dg", "explore", "nambang", "tebang"],
  execute: createXeryuuFeatureAdapter({
    name: "hunt",
    commands: ["jelajah", "dg", "explore", "nambang", "tebang"],
    sourceFile: "rpg/rpgadv.js",
  }),
};
