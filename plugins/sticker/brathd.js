import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:brathd",
  commands: ["brathd", "brathds", "brathdsticker"],
  execute: createXeryuuFeatureAdapter({
    name: "brathd",
    commands: ["brathd", "brathds", "brathdsticker"],
    sourceFile: "sticker/brathd.js",
  }),
};
