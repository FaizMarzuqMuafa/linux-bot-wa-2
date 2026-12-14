import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:nekopoi",
  commands: ["nekopoi", "neko", "nekocare", "hentaipoi"],
  execute: createXeryuuFeatureAdapter({
    name: "nekopoi",
    commands: ["nekopoi", "neko", "nekocare", "hentaipoi"],
    sourceFile: "anime/nekopoi.js",
  }),
};
