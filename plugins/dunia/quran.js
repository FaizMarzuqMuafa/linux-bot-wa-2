import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:quran",
  commands: ["quran", "alquran", "ayat", "surah", "ayatacak", "asmaulhusna", "asmaul"],
  execute: createXeryuuFeatureAdapter({
    name: "quran",
    commands: ["quran", "alquran", "ayat", "surah", "ayatacak", "asmaulhusna", "asmaul"],
    sourceFile: "dunia/quran.js",
  }),
};
