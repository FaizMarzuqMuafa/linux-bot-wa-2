import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:teraboxdl",
  commands: ["tbdl", "dubox"],
  execute: createXeryuuFeatureAdapter({
    name: "teraboxdl",
    commands: ["tbdl", "dubox"],
    sourceFile: "unduh/teraboxdl.js",
  }),
};
