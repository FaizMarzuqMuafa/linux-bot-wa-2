import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:applemusicdl",
  commands: ["applemusicdl", "amdl", "applemp3"],
  execute: createXeryuuFeatureAdapter({
    name: "applemusicdl",
    commands: ["applemusicdl", "amdl", "applemp3"],
    sourceFile: "unduh/applemusicdl.js",
  }),
};
