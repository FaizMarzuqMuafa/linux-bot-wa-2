import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:encodekit",
  commands: ["encodekit"],
  execute: createXeryuuFeatureAdapter({
    name: "encodekit",
    commands: ["encodekit"],
    sourceFile: "tools/encodekit.js",
  }),
};
