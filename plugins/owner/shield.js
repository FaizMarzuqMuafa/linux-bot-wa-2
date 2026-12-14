import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:shield",
  commands: ["shield", "keamanan", "security", "sec"],
  execute: createXeryuuFeatureAdapter({
    name: "shield",
    commands: ["shield", "keamanan", "security", "sec"],
    sourceFile: "owner/shield.js",
  }),
};
