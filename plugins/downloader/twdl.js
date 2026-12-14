import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:twdl",
  commands: ["twdl", "xdl", "twitterdl", "xdown", "twitter", "twvideo"],
  execute: createXeryuuFeatureAdapter({
    name: "twdl",
    commands: ["twdl", "xdl", "twitterdl", "xdown", "twitter", "twvideo"],
    sourceFile: "unduh/twdl.js",
  }),
};
