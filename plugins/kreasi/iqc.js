import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:iqc",
  commands: ["iphonequote", "quoteiphone"],
  execute: createXeryuuFeatureAdapter({
    name: "iqc",
    commands: ["iphonequote", "quoteiphone"],
    sourceFile: "kreasi/iqc.js",
  }),
};
