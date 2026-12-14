import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bilibilidl",
  commands: ["bilibilidl", "b23dl"],
  execute: createXeryuuFeatureAdapter({
    name: "bilibilidl",
    commands: ["bilibilidl", "b23dl"],
    sourceFile: "unduh/bilibilidl.js",
  }),
};
