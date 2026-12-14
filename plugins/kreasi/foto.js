import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:foto",
  commands: ["foto"],
  execute: createXeryuuFeatureAdapter({
    name: "foto",
    commands: ["foto"],
    sourceFile: "kreasi/foto.js",
  }),
};
