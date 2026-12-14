import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:capcutam",
  commands: ["capcutam"],
  execute: createXeryuuFeatureAdapter({
    name: "capcutam",
    commands: ["capcutam"],
    sourceFile: "kreasi/capcutam.js",
  }),
};
