import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:mathrush",
  commands: ["mathrush", "hitungcepat", "adumath", "mathgame"],
  execute: createXeryuuFeatureAdapter({
    name: "mathrush",
    commands: ["mathrush", "hitungcepat", "adumath", "mathgame"],
    sourceFile: "ekstra/mathrush.js",
  }),
};
