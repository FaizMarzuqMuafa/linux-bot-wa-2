import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

// Satu fitur (legacy/xeryuuFeatures/plugins/unduh/dl.js, alur Dionysus) melayani semua alias ini.
// ytmp3 / dlmp3 / audiodl / musicdl -> audio ; dl / unduh / download / ytdl -> video (ytmp4 punya plugin sendiri: plugins/downloader/ytmp4.js).
export default {
  name: "xeryuu:dl",
  commands: ["dl", "unduh", "download", "ytmp3", "ytdl", "dlmp3", "audiodl", "musicdl"],
  execute: createXeryuuFeatureAdapter({
    name: "dl",
    commands: ["dl", "unduh", "download", "ytmp3", "ytdl", "dlmp3", "audiodl", "musicdl"],
    sourceFile: "unduh/dl.js",
  }),
};
