import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:cook",
  commands: ["cook", "masak", "menumasak", "dapur"],
  execute: createXeryuuFeatureAdapter({
    name: "cook",
    commands: ["cook", "masak", "menumasak", "dapur"],
    sourceFile: "rpg/rpgcook.js",
  }),
};
