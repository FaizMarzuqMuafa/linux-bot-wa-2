import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:umur",
  commands: ["umur", "usia", "age", "selisih", "selisihtanggal", "tambahhari", "tglplus"],
  execute: createXeryuuFeatureAdapter({
    name: "umur",
    commands: ["umur", "usia", "age", "selisih", "selisihtanggal", "tambahhari", "tglplus"],
    sourceFile: "ekstra/umur.js",
  }),
};
