import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ucapan",
  commands: ["ucapan", "kartuucapan", "selamat"],
  execute: createXeryuuFeatureAdapter({
    name: "ucapan",
    commands: ["ucapan", "kartuucapan", "selamat"],
    sourceFile: "kreasi/ucapan.js",
  }),
};
