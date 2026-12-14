import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:sosmedkit",
  commands: ["sosmedkit"],
  execute: createXeryuuFeatureAdapter({
    name: "sosmedkit",
    commands: ["sosmedkit"],
    sourceFile: "tools/sosmedkit.js",
  }),
};
