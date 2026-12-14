import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bacamanga",
  commands: ["bacamanga", "mangaread", "readmanga", "mdx", "mangadex", "bacakomik", "mangabaca"],
  execute: createXeryuuFeatureAdapter({
    name: "bacamanga",
    commands: ["bacamanga", "mangaread", "readmanga", "mdx", "mangadex", "bacakomik", "mangabaca"],
    sourceFile: "anime/bacamanga.js",
  }),
};
