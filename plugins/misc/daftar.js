import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:daftar",
  commands: ["daftar", "register", "reg", "verif", "verifikasi", "setuju", "cekreg", "statusreg"],
  execute: createXeryuuFeatureAdapter({
    name: "daftar",
    commands: ["daftar", "register", "reg", "verif", "verifikasi", "setuju", "cekreg", "statusreg"],
    sourceFile: "main/daftar.js",
  }),
};
