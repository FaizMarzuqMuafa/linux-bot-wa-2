import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:douyindl",
  commands: ["douyindl"],
  execute: createXeryuuFeatureAdapter({
    name: "douyindl",
    commands: ["douyindl"],
    sourceFile: "unduh/douyindl.js",
  }),
};
