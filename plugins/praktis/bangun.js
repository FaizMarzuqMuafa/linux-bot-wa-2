import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:luas",
  commands: ["luas", "bangun", "keliling", "volume", "rumusbangun"],
  execute: createXeryuuFeatureAdapter({
    name: "luas",
    commands: ["luas", "bangun", "keliling", "volume", "rumusbangun"],
    sourceFile: "praktis/bangun.js",
  }),
};
