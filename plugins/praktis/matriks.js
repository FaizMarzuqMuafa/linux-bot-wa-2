import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:matriks",
  commands: ["matriks", "matrix", "determinan", "invers"],
  execute: createXeryuuFeatureAdapter({
    name: "matriks",
    commands: ["matriks", "matrix", "determinan", "invers"],
    sourceFile: "praktis/matriks.js",
  }),
};
