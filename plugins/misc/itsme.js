import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:itsme",
  commands: ["itsme", "itsmevn", "videobulat"],
  execute: createXeryuuFeatureAdapter({
    name: "itsme",
    commands: ["itsme", "itsmevn", "videobulat"],
    sourceFile: "main/itsme.js",
  }),
};
