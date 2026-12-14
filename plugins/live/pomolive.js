import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pomolive",
  commands: ["pomolive", "pomodorolive", "timerfokus", "fokuslive"],
  execute: createXeryuuFeatureAdapter({
    name: "pomolive",
    commands: ["pomolive", "pomodorolive", "timerfokus", "fokuslive"],
    sourceFile: "live/pomolive.js",
  }),
};
