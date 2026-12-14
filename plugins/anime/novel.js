import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:novel",
  commands: ["novel", "bacanovel", "ebook", "gutenberg", "bukudigital", "novelread"],
  execute: createXeryuuFeatureAdapter({
    name: "novel",
    commands: ["novel", "bacanovel", "ebook", "gutenberg", "bukudigital", "novelread"],
    sourceFile: "anime/novel.js",
  }),
};
