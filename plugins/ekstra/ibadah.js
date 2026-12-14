import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ibadah",
  commands: ["ibadah", "amalan", "salatku", "trackeribadah"],
  execute: createXeryuuFeatureAdapter({
    name: "ibadah",
    commands: ["ibadah", "amalan", "salatku", "trackeribadah"],
    sourceFile: "ekstra/ibadah.js",
  }),
};
