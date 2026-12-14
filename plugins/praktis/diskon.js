import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:diskon",
  commands: ["diskon", "hitungdiskon", "discount", "ppn"],
  execute: createXeryuuFeatureAdapter({
    name: "diskon",
    commands: ["diskon", "hitungdiskon", "discount", "ppn"],
    sourceFile: "praktis/diskon.js",
  }),
};
