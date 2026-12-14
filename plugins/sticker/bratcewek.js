import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratcewek",
  commands: ["bratcewek", "cewekbrat", "bratgirl", "bratperempuan"],
  execute: createXeryuuFeatureAdapter({
    name: "bratcewek",
    commands: ["bratcewek", "cewekbrat", "bratgirl", "bratperempuan"],
    sourceFile: "sticker/bratcewek.js",
  }),
};
