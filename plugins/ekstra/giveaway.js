import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:giveaway",
  commands: ["giveaway", "ikut", "undian"],
  execute: createXeryuuFeatureAdapter({
    name: "giveaway",
    commands: ["giveaway", "ikut", "undian"],
    sourceFile: "ekstra/giveaway.js",
  }),
};
