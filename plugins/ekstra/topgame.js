import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:topgame",
  commands: ["topgame", "skorku", "leaderboardgame", "skorgame"],
  execute: createXeryuuFeatureAdapter({
    name: "topgame",
    commands: ["topgame", "skorku", "leaderboardgame", "skorgame"],
    sourceFile: "ekstra/topgame.js",
  }),
};
