import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:swgc",
  commands: ["swgc", "statusgrup", "swgrup", "sgc", "upswgc"],
  execute: createXeryuuFeatureAdapter({
    name: "swgc",
    commands: ["swgc", "statusgrup", "swgrup", "sgc", "upswgc"],
    sourceFile: "group/swgc.js",
  }),
};
