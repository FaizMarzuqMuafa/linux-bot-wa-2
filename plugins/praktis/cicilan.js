import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:cicilan",
  commands: ["cicilan", "simulasicicilan", "pinjaman", "kreditsim"],
  execute: createXeryuuFeatureAdapter({
    name: "cicilan",
    commands: ["cicilan", "simulasicicilan", "pinjaman", "kreditsim"],
    sourceFile: "praktis/cicilan.js",
  }),
};
