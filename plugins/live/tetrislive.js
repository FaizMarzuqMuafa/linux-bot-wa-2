import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tetrislive",
  commands: ["tetrislive", "blocklive"],
  execute: createXeryuuFeatureAdapter({
    name: "tetrislive",
    commands: ["tetrislive", "blocklive"],
    sourceFile: "live/tetrislive.js",
  }),
};
