import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tasbih",
  commands: ["tasbih", "dzikir", "zikir", "hitungdzikir"],
  execute: createXeryuuFeatureAdapter({
    name: "tasbih",
    commands: ["tasbih", "dzikir", "zikir", "hitungdzikir"],
    sourceFile: "ekstra/tasbih.js",
  }),
};
