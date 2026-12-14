import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:listtools",
  commands: ["listtools", "sortir", "unik", "dedupe", "nomori", "acaklist", "gabung", "bersih", "hitungbaris", "balikbaris"],
  execute: createXeryuuFeatureAdapter({
    name: "listtools",
    commands: ["listtools", "sortir", "unik", "dedupe", "nomori", "acaklist", "gabung", "bersih", "hitungbaris", "balikbaris"],
    sourceFile: "tools/listtools.js",
  }),
};
