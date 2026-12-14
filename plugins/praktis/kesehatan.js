import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bmi",
  commands: ["bmi", "air", "tdee", "detak", "kalori"],
  execute: createXeryuuFeatureAdapter({
    name: "bmi",
    commands: ["bmi", "air", "tdee", "detak", "kalori"],
    sourceFile: "praktis/kesehatan.js",
  }),
};
