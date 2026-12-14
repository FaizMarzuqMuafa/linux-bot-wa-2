import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:mesinwaktu",
  commands: ["mesinwaktu", "timemachine", "tanggalku", "ceknanggal"],
  execute: createXeryuuFeatureAdapter({
    name: "mesinwaktu",
    commands: ["mesinwaktu", "timemachine", "tanggalku", "ceknanggal"],
    sourceFile: "ajaib/mesinwaktu.js",
  }),
};
