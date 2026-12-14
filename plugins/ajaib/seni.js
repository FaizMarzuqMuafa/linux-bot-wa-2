import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:seni",
  commands: ["seni", "lukisan_unik", "artgen", "lukisku"],
  execute: createXeryuuFeatureAdapter({
    name: "seni",
    commands: ["seni", "lukisan_unik", "artgen", "lukisku"],
    sourceFile: "ajaib/seni.js",
  }),
};
