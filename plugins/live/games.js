import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:games",
  commands: ["games", "arcade", "permainan"],
  execute: createXeryuuFeatureAdapter({
    name: "games",
    commands: ["games", "arcade", "permainan"],
    sourceFile: "live/games.js",
  }),
};
