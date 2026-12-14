import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:habit",
  commands: ["habit", "kebiasaan", "habittracker"],
  execute: createXeryuuFeatureAdapter({
    name: "habit",
    commands: ["habit", "kebiasaan", "habittracker"],
    sourceFile: "praktis/habit.js",
  }),
};
