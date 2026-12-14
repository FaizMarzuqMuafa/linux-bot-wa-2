import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:inf",
  commands: ["inf", "infobot", "botinfo"],
  execute: createXeryuuFeatureAdapter({
    name: "inf",
    commands: ["inf", "infobot", "botinfo"],
    sourceFile: "tools/inf.js",
  }),
};
