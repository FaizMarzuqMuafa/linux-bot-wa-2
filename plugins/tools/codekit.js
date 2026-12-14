import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:codekit",
  commands: ["codekit"],
  execute: createXeryuuFeatureAdapter({
    name: "codekit",
    commands: ["codekit"],
    sourceFile: "tools/codekit.js",
  }),
};
