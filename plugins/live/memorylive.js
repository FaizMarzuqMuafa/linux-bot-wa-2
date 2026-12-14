import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:memorylive",
  commands: ["memorylive"],
  execute: createXeryuuFeatureAdapter({
    name: "memorylive",
    commands: ["memorylive"],
    sourceFile: "live/memorylive.js",
  }),
};
