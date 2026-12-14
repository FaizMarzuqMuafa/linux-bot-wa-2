import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:rodalive",
  commands: ["rodalive", "roda", "spinwheel", "wheel", "putarroda"],
  execute: createXeryuuFeatureAdapter({
    name: "rodalive",
    commands: ["rodalive", "roda", "spinwheel", "wheel", "putarroda"],
    sourceFile: "live/rodalive.js",
  }),
};
