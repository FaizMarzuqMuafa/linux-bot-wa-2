import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:carbon",
  commands: ["carbon", "kutipan", "sertifikat"],
  execute: createXeryuuFeatureAdapter({
    name: "carbon",
    commands: ["carbon", "kutipan", "sertifikat"],
    sourceFile: "kreasi/kartu.js",
  }),
};
