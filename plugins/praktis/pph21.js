import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pph21",
  commands: ["pph21", "pajakgaji", "hitungpph"],
  execute: createXeryuuFeatureAdapter({
    name: "pph21",
    commands: ["pph21", "pajakgaji", "hitungpph"],
    sourceFile: "praktis/pph21.js",
  }),
};
