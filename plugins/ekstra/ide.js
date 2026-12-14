import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ide",
  commands: ["ide", "makan", "aktivitas", "lempar", "koinflip", "bingung"],
  execute: createXeryuuFeatureAdapter({
    name: "ide",
    commands: ["ide", "makan", "aktivitas", "lempar", "koinflip", "bingung"],
    sourceFile: "ekstra/ide.js",
  }),
};
