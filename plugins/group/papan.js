import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:papan",
  commands: ["papan", "skorgrup", "scoreboard", "papanskor"],
  execute: createXeryuuFeatureAdapter({
    name: "papan",
    commands: ["papan", "skorgrup", "scoreboard", "papanskor"],
    sourceFile: "group/papan.js",
  }),
};
