import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:sandi",
  commands: ["sandi", "encode", "decode", "enkripsi", "dekripsi"],
  execute: createXeryuuFeatureAdapter({
    name: "sandi",
    commands: ["sandi", "encode", "decode", "enkripsi", "dekripsi"],
    sourceFile: "praktis/sandi.js",
  }),
};
