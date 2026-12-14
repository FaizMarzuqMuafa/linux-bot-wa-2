import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:skills",
  commands: ["skills", "skill", "skilltree", "pohonskill", "learn", "skillup", "belajar", "skillreset", "resetskill"],
  execute: createXeryuuFeatureAdapter({
    name: "skills",
    commands: ["skills", "skill", "skilltree", "pohonskill", "learn", "skillup", "belajar", "skillreset", "resetskill"],
    sourceFile: "rpg/rpgskill.js",
  }),
};
