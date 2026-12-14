import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:lembur",
  commands: ["lembur", "upahlembur", "hitunglembur", "overtime"],
  execute: createXeryuuFeatureAdapter({
    name: "lembur",
    commands: ["lembur", "upahlembur", "hitunglembur", "overtime"],
    sourceFile: "praktis/lembur.js",
  }),
};
