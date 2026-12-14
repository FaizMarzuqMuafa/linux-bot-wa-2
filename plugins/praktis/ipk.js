import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ipk",
  commands: ["ipk", "ips", "nilaiakhir"],
  execute: createXeryuuFeatureAdapter({
    name: "ipk",
    commands: ["ipk", "ips", "nilaiakhir"],
    sourceFile: "praktis/ipk.js",
  }),
};
