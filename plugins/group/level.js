import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:level",
  commands: ["level", "xp", "rankgrup", "kartulevel", "lbgrup", "peringkat", "topxp", "levelup", "resetlevel"],
  execute: createXeryuuFeatureAdapter({
    name: "level",
    commands: ["level", "xp", "rankgrup", "kartulevel", "lbgrup", "peringkat", "topxp", "levelup", "resetlevel"],
    sourceFile: "group/level.js",
  }),
};
