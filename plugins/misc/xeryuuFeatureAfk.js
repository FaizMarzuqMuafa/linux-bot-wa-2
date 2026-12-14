import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:afk",
  commands: ["unafk"],
  execute: createXeryuuFeatureAdapter({
    name: "afk",
    commands: ["unafk"],
    sourceFile: "main/afk.js",
  }),
};
