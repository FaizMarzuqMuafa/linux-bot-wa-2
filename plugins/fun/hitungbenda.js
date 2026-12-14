import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:hitungbenda",
  commands: ["hitungbenda", "hitunggambar", "countgame", "berapabenda"],
  execute: createXeryuuFeatureAdapter({
    name: "hitungbenda",
    commands: ["hitungbenda", "hitunggambar", "countgame", "berapabenda"],
    sourceFile: "fun/hitungbenda.js",
  }),
};
