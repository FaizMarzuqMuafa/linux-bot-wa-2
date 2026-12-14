import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:catatanlive",
  commands: ["catatanlive", "catatan", "todolive", "notelive"],
  execute: createXeryuuFeatureAdapter({
    name: "catatanlive",
    commands: ["catatanlive", "catatan", "todolive", "notelive"],
    sourceFile: "live/catatanlive.js",
  }),
};
