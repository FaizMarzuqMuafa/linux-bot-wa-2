import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:smeme",
  commands: ["memesticker", "memes"],
  execute: createXeryuuFeatureAdapter({
    name: "smeme",
    commands: ["memesticker", "memes"],
    sourceFile: "sticker/smeme.js",
  }),
};
