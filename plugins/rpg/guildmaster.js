import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:guildmaster",
  commands: ["gm", "sensei"],
  execute: createXeryuuFeatureAdapter({
    name: "guildmaster",
    commands: ["gm", "sensei"],
    sourceFile: "rpg/guildmaster.js",
  }),
};
