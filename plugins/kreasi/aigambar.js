import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:toanime",
  commands: ["jadianime", "jadichibi", "chibi", "gimg", "genimg", "geminiimg", "editgambar", "aiedit"],
  execute: createXeryuuFeatureAdapter({
    name: "toanime",
    commands: ["jadianime", "jadichibi", "chibi", "gimg", "genimg", "geminiimg", "editgambar", "aiedit"],
    sourceFile: "kreasi/aigambar.js",
  }),
};
