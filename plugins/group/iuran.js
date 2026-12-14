import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:iuran",
  commands: ["iuran", "kasgrup", "tagihangrup", "tunggakan"],
  execute: createXeryuuFeatureAdapter({
    name: "iuran",
    commands: ["iuran", "kasgrup", "tagihangrup", "tunggakan"],
    sourceFile: "group/iuran.js",
  }),
};
