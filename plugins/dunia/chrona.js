import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tanggal",
  commands: ["tanggal", "kalender", "calendar", "date", "libur", "harilibur", "hitunghari"],
  execute: createXeryuuFeatureAdapter({
    name: "tanggal",
    commands: ["tanggal", "kalender", "calendar", "date", "libur", "harilibur", "hitunghari"],
    sourceFile: "dunia/chrona.js",
  }),
};
