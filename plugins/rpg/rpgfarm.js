import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kebun",
  commands: ["tanam", "plant", "bibit"],
  execute: createXeryuuFeatureAdapter({
    name: "kebun",
    commands: ["tanam", "plant", "bibit"],
    sourceFile: "rpg/rpgfarm.js",
  }),
};
