import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:scrapekit",
  commands: ["scrapekit", "kabar", "trending", "kbbi", "resep", "emas", "og", "artikel"],
  execute: createXeryuuFeatureAdapter({
    name: "scrapekit",
    commands: ["scrapekit", "kabar", "trending", "kbbi", "resep", "emas", "og", "artikel"],
    sourceFile: "dunia/scrapekit.js",
  }),
};
