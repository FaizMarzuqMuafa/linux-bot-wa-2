import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pace",
  commands: ["pace", "fitnes", "lari"],
  execute: createXeryuuFeatureAdapter({
    name: "pace",
    commands: ["pace", "fitnes", "lari"],
    sourceFile: "praktis/fitnes.js",
  }),
};
