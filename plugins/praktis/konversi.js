import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:konv",
  commands: ["konv", "convert", "suhu", "ubahsatuan", "konvsatuan"],
  execute: createXeryuuFeatureAdapter({
    name: "konv",
    commands: ["konv", "convert", "suhu", "ubahsatuan", "konvsatuan"],
    sourceFile: "praktis/konversi.js",
  }),
};
