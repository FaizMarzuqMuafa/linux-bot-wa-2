import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:toimg",
  commands: ["topng", "toaudio"],
  execute: createXeryuuFeatureAdapter({
    name: "toimg",
    commands: ["topng", "toaudio"],
    sourceFile: "tools/ubah.js",
  }),
};
