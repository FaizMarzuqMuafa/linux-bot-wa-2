import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:logo",
  commands: ["logo", "logoteks", "textlogo", "banner"],
  execute: createXeryuuFeatureAdapter({
    name: "logo",
    commands: ["logo", "logoteks", "textlogo", "banner"],
    sourceFile: "kreasi/logo.js",
  }),
};
