import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ban",
  commands: ["listban"],
  execute: createXeryuuFeatureAdapter({
    name: "ban",
    commands: ["listban"],
    sourceFile: "owner/ban.js",
  }),
};
