import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:patungan",
  commands: ["patungan", "splitbill", "bagitagihan", "urunan"],
  execute: createXeryuuFeatureAdapter({
    name: "patungan",
    commands: ["patungan", "splitbill", "bagitagihan", "urunan"],
    sourceFile: "praktis/patungan.js",
  }),
};
