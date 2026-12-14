import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:dasbor",
  commands: ["dasbor", "dashboard", "harianku", "pribadi", "dasborku"],
  execute: createXeryuuFeatureAdapter({
    name: "dasbor",
    commands: ["dasbor", "dashboard", "harianku", "pribadi", "dasborku"],
    sourceFile: "ekstra/dasbor.js",
  }),
};
