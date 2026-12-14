import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:getpp",
  commands: ["bio", "fotoprofil", "cekbio"],
  execute: createXeryuuFeatureAdapter({
    name: "getpp",
    commands: ["bio", "fotoprofil", "cekbio"],
    sourceFile: "tools/profil.js",
  }),
};
