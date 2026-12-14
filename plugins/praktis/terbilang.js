import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:terbilang",
  commands: ["terbilang", "bilang", "angkakekata"],
  execute: createXeryuuFeatureAdapter({
    name: "terbilang",
    commands: ["terbilang", "bilang", "angkakekata"],
    sourceFile: "praktis/terbilang.js",
  }),
};
