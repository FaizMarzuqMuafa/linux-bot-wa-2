import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:hitung",
  commands: ["hitung", "calc", "kalkulator", "hit"],
  execute: createXeryuuFeatureAdapter({
    name: "hitung",
    commands: ["hitung", "calc", "kalkulator", "hit"],
    sourceFile: "dunia/hitung.js",
  }),
};
