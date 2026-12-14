import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:stok",
  commands: ["stok", "stokbarang", "gudang", "persediaan"],
  execute: createXeryuuFeatureAdapter({
    name: "stok",
    commands: ["stok", "stokbarang", "gudang", "persediaan"],
    sourceFile: "ekstra/stok.js",
  }),
};
