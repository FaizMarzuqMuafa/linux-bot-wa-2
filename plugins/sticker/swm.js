import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:swm",
  commands: ["stickermark", "swm", "stickerwm", "colong"],
  execute: createXeryuuFeatureAdapter({
    name: "swm",
    commands: ["stickermark", "swm", "stickerwm", "colong"],
    sourceFile: "sticker/swm.js",
  }),
};
