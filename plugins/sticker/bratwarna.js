import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratwarna",
  commands: ["bratwarna", "bratwarnavid", "bratpink", "bratdark"],
  execute: createXeryuuFeatureAdapter({
    name: "bratwarna",
    commands: ["bratwarna", "bratwarnavid", "bratpink", "bratdark"],
    sourceFile: "sticker/bratwarna.js",
  }),
};
