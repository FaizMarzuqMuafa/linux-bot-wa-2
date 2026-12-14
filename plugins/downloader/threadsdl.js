import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:threadsdl",
  commands: ["threadsdl", "threadsvideo"],
  execute: createXeryuuFeatureAdapter({
    name: "threadsdl",
    commands: ["threadsdl", "threadsvideo"],
    sourceFile: "unduh/threadsdl.js",
  }),
};
