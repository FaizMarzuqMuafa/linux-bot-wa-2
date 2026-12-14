import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:absen",
  commands: ["absen", "hadir", "izin", "sakit"],
  execute: createXeryuuFeatureAdapter({
    name: "absen",
    commands: ["absen", "hadir", "izin", "sakit"],
    sourceFile: "ekstra/absen.js",
  }),
};
