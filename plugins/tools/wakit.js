import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:wakit",
  commands: ["wakit"],
  execute: createXeryuuFeatureAdapter({
    name: "wakit",
    commands: ["wakit"],
    sourceFile: "tools/wakit.js",
  }),
};
