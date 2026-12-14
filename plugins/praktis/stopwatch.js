import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:stopwatch",
  commands: ["stopwatch", "sw"],
  execute: createXeryuuFeatureAdapter({
    name: "stopwatch",
    commands: ["stopwatch", "sw"],
    sourceFile: "praktis/stopwatch.js",
  }),
};
