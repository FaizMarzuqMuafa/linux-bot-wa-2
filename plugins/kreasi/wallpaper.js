import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:wallpaper",
  commands: ["wp", "walpaper", "latar"],
  execute: createXeryuuFeatureAdapter({
    name: "wallpaper",
    commands: ["wp", "walpaper", "latar"],
    sourceFile: "kreasi/wallpaper.js",
  }),
};
