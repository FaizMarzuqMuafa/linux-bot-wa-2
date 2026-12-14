import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:textops",
  commands: ["textops"],
  execute: createXeryuuFeatureAdapter({
    name: "textops",
    commands: ["textops"],
    sourceFile: "tools/textops.js",
  }),
};
