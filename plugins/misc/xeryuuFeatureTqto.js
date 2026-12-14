import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tqto",
  commands: ["credits", "kredit", "thanksto"],
  execute: createXeryuuFeatureAdapter({
    name: "tqto",
    commands: ["credits", "kredit", "thanksto"],
    sourceFile: "main/tqto.js",
  }),
};
