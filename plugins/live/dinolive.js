import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:dinolive",
  commands: ["dinolive", "trex"],
  execute: createXeryuuFeatureAdapter({
    name: "dinolive",
    commands: ["dinolive", "trex"],
    sourceFile: "live/dinolive.js",
  }),
};
