import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:jadwalbuka",
  commands: ["jadwalbuka", "jadwalgrup", "jadwaltutup", "hapusjadwal", "listjadwal"],
  execute: createXeryuuFeatureAdapter({
    name: "jadwalbuka",
    commands: ["jadwalbuka", "jadwalgrup", "jadwaltutup", "hapusjadwal", "listjadwal"],
    sourceFile: "group/jadwalgrup.js",
  }),
};
