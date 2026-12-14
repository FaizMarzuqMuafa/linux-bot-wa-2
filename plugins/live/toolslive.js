import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:toolslive",
  commands: ["toolslive", "timerlive", "hitunglive"],
  execute: createXeryuuFeatureAdapter({
    name: "toolslive",
    commands: ["toolslive", "timerlive", "hitunglive"],
    sourceFile: "live/toolslive.js",
  }),
};
