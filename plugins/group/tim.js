import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tim",
  commands: ["tim", "timgrup", "tagtim", "kelompokgrup"],
  execute: createXeryuuFeatureAdapter({
    name: "tim",
    commands: ["tim", "timgrup", "tagtim", "kelompokgrup"],
    sourceFile: "group/tim.js",
  }),
};
