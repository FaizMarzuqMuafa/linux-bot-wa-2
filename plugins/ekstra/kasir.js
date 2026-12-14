import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kasir",
  commands: ["kasir", "pos", "nota", "jualan"],
  execute: createXeryuuFeatureAdapter({
    name: "kasir",
    commands: ["kasir", "pos", "nota", "jualan"],
    sourceFile: "ekstra/kasir.js",
  }),
};
