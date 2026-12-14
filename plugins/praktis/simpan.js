import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:simpan",
  commands: ["simpan", "daftarsimpan", "hapussimpan", "snippet"],
  execute: createXeryuuFeatureAdapter({
    name: "simpan",
    commands: ["simpan", "daftarsimpan", "hapussimpan", "snippet"],
    sourceFile: "praktis/simpan.js",
  }),
};
