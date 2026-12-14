import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:topchat",
  commands: ["toppesan", "aktif", "resettopchat"],
  execute: createXeryuuFeatureAdapter({
    name: "topchat",
    commands: ["toppesan", "aktif", "resettopchat"],
    sourceFile: "group/topchat.js",
  }),
};
