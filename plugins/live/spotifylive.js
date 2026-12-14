import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:spotifylive",
  commands: ["spotifylive", "musiklive", "slive", "dengerin"],
  execute: createXeryuuFeatureAdapter({
    name: "spotifylive",
    commands: ["spotifylive", "musiklive", "slive", "dengerin"],
    sourceFile: "live/spotifylive.js",
  }),
};
