import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pasarbudak",
  commands: ["pasarbudak", "budakku", "jinakkan", "skilljinak", "ras", "kerjasemua", "pasangbudak", "latih", "belibudak", "lepasbudak"],
  execute: createXeryuuFeatureAdapter({
    name: "pasarbudak",
    commands: ["pasarbudak", "budakku", "jinakkan", "skilljinak", "ras", "kerjasemua", "pasangbudak", "latih", "belibudak", "lepasbudak"],
    sourceFile: "rpg/rpgslave.js",
  }),
};
