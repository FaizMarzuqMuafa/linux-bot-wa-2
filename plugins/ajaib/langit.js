import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:langit",
  commands: ["langit", "petalangit", "sky", "bulan", "fasebulan", "moon"],
  execute: createXeryuuFeatureAdapter({
    name: "langit",
    commands: ["langit", "petalangit", "sky", "bulan", "fasebulan", "moon"],
    sourceFile: "ajaib/langit.js",
  }),
};
