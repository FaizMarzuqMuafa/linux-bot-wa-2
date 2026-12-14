import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:baristeks",
  commands: ["baristeks", "palindrom", "urutkan", "acakbaris", "frekuensi"],
  execute: createXeryuuFeatureAdapter({
    name: "baristeks",
    commands: ["baristeks", "palindrom", "urutkan", "acakbaris", "frekuensi"],
    sourceFile: "tools/baristeks.js",
  }),
};
