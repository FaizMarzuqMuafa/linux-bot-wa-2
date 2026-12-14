import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:flappylive",
  commands: ["flappylive"],
  execute: createXeryuuFeatureAdapter({
    name: "flappylive",
    commands: ["flappylive"],
    sourceFile: "live/flappylive.js",
  }),
};
