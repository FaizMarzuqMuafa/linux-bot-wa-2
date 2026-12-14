import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:redditdl",
  commands: ["redditdl", "rddt"],
  execute: createXeryuuFeatureAdapter({
    name: "redditdl",
    commands: ["redditdl", "rddt"],
    sourceFile: "unduh/redditdl.js",
  }),
};
