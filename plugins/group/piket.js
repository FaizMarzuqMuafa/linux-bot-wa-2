import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:piket",
  commands: ["piket", "jadwalpiket", "ronda"],
  execute: createXeryuuFeatureAdapter({
    name: "piket",
    commands: ["piket", "jadwalpiket", "ronda"],
    sourceFile: "group/piket.js",
  }),
};
