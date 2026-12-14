import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:buku",
  commands: ["buku", "baca", "bacaan", "readinglist", "perpus"],
  execute: createXeryuuFeatureAdapter({
    name: "buku",
    commands: ["buku", "baca", "bacaan", "readinglist", "perpus"],
    sourceFile: "ekstra/buku.js",
  }),
};
