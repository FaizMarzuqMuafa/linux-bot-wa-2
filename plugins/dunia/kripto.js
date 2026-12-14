import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kripto",
  commands: ["kripto", "crypto", "hargakripto", "coin"],
  execute: createXeryuuFeatureAdapter({
    name: "kripto",
    commands: ["kripto", "crypto", "hargakripto", "coin"],
    sourceFile: "dunia/kripto.js",
  }),
};
