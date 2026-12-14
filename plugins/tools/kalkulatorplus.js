import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kalkulatorplus",
  commands: ["kalkulatorplus"],
  execute: createXeryuuFeatureAdapter({
    name: "kalkulatorplus",
    commands: ["kalkulatorplus"],
    sourceFile: "tools/kalkulatorplus.js",
  }),
};
