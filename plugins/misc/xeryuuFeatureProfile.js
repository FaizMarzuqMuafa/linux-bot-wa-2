import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:profile",
  commands: ["akun", "myprofile", "akunku"],
  execute: createXeryuuFeatureAdapter({
    name: "profile",
    commands: ["akun", "myprofile", "akunku"],
    sourceFile: "main/profile.js",
  }),
};
