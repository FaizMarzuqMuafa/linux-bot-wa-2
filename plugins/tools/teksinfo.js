import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:teksinfo",
  commands: ["teksinfo", "analisisteks", "infoteks", "bandingteks", "samateks", "cekpassword", "cekkatasandi"],
  execute: createXeryuuFeatureAdapter({
    name: "teksinfo",
    commands: ["teksinfo", "analisisteks", "infoteks", "bandingteks", "samateks", "cekpassword", "cekkatasandi"],
    sourceFile: "tools/teksinfo.js",
  }),
};
