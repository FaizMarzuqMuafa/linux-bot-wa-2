import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:webplus",
  commands: ["webplus", "cekssl"],
  execute: createXeryuuFeatureAdapter({
    name: "webplus",
    commands: ["webplus", "cekssl"],
    sourceFile: "tools/webplus.js",
  }),
};
