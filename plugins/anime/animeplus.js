import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:animeplus",
  commands: ["animeplus"],
  execute: createXeryuuFeatureAdapter({
    name: "animeplus",
    commands: ["animeplus"],
    sourceFile: "anime/animeplus.js",
  }),
};
