import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:namagen",
  commands: ["buatnama", "namafantasi"],
  execute: createXeryuuFeatureAdapter({
    name: "namagen",
    commands: ["buatnama", "namafantasi"],
    sourceFile: "kreasi/namagen.js",
  }),
};
