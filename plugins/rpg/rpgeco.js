import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:daily",
  commands: ["equip", "inventory", "unequip"],
  execute: createXeryuuFeatureAdapter({
    name: "daily",
    commands: ["equip", "inventory", "unequip"],
    sourceFile: "rpg/rpgeco.js",
  }),
};
