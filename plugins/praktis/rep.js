import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:rep",
  commands: ["rep", "reputasi", "toprep", "cekrep"],
  execute: createXeryuuFeatureAdapter({
    name: "rep",
    commands: ["rep", "reputasi", "toprep", "cekrep"],
    sourceFile: "praktis/rep.js",
  }),
};
