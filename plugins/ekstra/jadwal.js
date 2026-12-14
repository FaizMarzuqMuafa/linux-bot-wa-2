import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:jadwal",
  commands: ["jadwal", "schedule", "jadwalku", "jadwalmingguan"],
  execute: createXeryuuFeatureAdapter({
    name: "jadwal",
    commands: ["jadwal", "schedule", "jadwalku", "jadwalmingguan"],
    sourceFile: "ekstra/jadwal.js",
  }),
};
