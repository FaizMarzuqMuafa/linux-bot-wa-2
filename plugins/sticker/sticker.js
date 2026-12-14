import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:s",
  commands: ["stickergif"],
  execute: createXeryuuFeatureAdapter({
    name: "s",
    commands: ["stickergif"],
    sourceFile: "sticker/sticker.js",
  }),
};
