import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:achievement",
  commands: ["ach", "prestasi", "claimach", "klaimach"],
  execute: createXeryuuFeatureAdapter({
    name: "achievement",
    commands: ["ach", "prestasi", "claimach", "klaimach"],
    sourceFile: "rpg/rpgach.js",
  }),
};
