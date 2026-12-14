import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:cekinaktif",
  commands: ["cekinaktif", "inaktif", "kickinaktif", "cekdiam"],
  execute: createXeryuuFeatureAdapter({
    name: "cekinaktif",
    commands: ["cekinaktif", "inaktif", "kickinaktif", "cekdiam"],
    sourceFile: "group/inaktif.js",
  }),
};
