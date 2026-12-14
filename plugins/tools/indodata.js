import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:indodata",
  commands: ["indodata", "plat", "kodebank", "cekoperator", "platnomor"],
  execute: createXeryuuFeatureAdapter({
    name: "indodata",
    commands: ["indodata", "plat", "kodebank", "cekoperator", "platnomor"],
    sourceFile: "tools/indodata.js",
  }),
};
