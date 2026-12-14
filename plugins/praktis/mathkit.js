import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:mathkit",
  commands: ["mathkit"],
  execute: createXeryuuFeatureAdapter({
    name: "mathkit",
    commands: ["mathkit"],
    sourceFile: "praktis/mathkit.js",
  }),
};
