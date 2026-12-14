import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:belanja",
  commands: ["belanja", "shopping", "daftarbelanja"],
  execute: createXeryuuFeatureAdapter({
    name: "belanja",
    commands: ["belanja", "shopping", "daftarbelanja"],
    sourceFile: "ekstra/belanja.js",
  }),
};
