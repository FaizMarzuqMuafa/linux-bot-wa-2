import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:wordlelive",
  commands: ["wordlelive", "katalive"],
  execute: createXeryuuFeatureAdapter({
    name: "wordlelive",
    commands: ["wordlelive", "katalive"],
    sourceFile: "live/wordlelive.js",
  }),
};
