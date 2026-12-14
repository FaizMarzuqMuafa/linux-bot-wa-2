import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tip",
  commands: ["tip", "tagihanresto", "splitresto", "bayarresto"],
  execute: createXeryuuFeatureAdapter({
    name: "tip",
    commands: ["tip", "tagihanresto", "splitresto", "bayarresto"],
    sourceFile: "praktis/tipresto.js",
  }),
};
