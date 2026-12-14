import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:enc64",
  commands: ["enc64", "dec64", "pass", "uuid", "besar", "kecil", "kapital", "rot13", "demorse", "debiner", "hitungkata"],
  execute: createXeryuuFeatureAdapter({
    name: "enc64",
    commands: ["enc64", "dec64", "pass", "uuid", "besar", "kecil", "kapital", "rot13", "demorse", "debiner", "hitungkata"],
    sourceFile: "tools/teks.js",
  }),
};
