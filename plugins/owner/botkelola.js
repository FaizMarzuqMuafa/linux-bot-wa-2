import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:listgc",
  commands: ["listgc", "gclist", "siaran", "joingc", "blokir", "unblock", "bukablokir", "setbio", "setppbot", "setfotobot"],
  execute: createXeryuuFeatureAdapter({
    name: "listgc",
    commands: ["listgc", "gclist", "siaran", "joingc", "blokir", "unblock", "bukablokir", "setbio", "setppbot", "setfotobot"],
    sourceFile: "owner/botkelola.js",
  }),
};
