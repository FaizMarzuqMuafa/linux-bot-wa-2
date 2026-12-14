import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tulis",
  commands: ["tulis", "nulis", "handwrite", "tulisan"],
  execute: createXeryuuFeatureAdapter({
    name: "tulis",
    commands: ["tulis", "nulis", "handwrite", "tulisan"],
    sourceFile: "kreasi/tulis.js",
  }),
};
