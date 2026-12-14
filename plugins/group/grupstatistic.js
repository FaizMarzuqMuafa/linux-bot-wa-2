import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:grupstatistic",
  commands: ["grupstatistic", "grupstat", "statgrup", "gcstat"],
  execute: createXeryuuFeatureAdapter({
    name: "grupstatistic",
    commands: ["grupstatistic", "grupstat", "statgrup", "gcstat"],
    sourceFile: "group/grupstatistic.js",
  }),
};
