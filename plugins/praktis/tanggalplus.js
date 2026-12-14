import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:harike",
  commands: ["harike", "kabisat", "jumlahhari"],
  execute: createXeryuuFeatureAdapter({
    name: "harike",
    commands: ["harike", "kabisat", "jumlahhari"],
    sourceFile: "praktis/tanggalplus.js",
  }),
};
