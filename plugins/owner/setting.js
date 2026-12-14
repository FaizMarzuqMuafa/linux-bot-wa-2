import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:setting",
  commands: ["setting", "settings", "pengaturan", "set", "resetsetting"],
  execute: createXeryuuFeatureAdapter({
    name: "setting",
    commands: ["setting", "settings", "pengaturan", "set", "resetsetting"],
    sourceFile: "owner/setting.js",
  }),
};
