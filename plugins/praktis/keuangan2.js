import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:nabung",
  commands: ["nabung", "inflasi", "bep", "margin", "hargajual", "danadarurat"],
  execute: createXeryuuFeatureAdapter({
    name: "nabung",
    commands: ["nabung", "inflasi", "bep", "margin", "hargajual", "danadarurat"],
    sourceFile: "praktis/keuangan2.js",
  }),
};
