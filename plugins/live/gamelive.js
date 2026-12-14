import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:gamelive",
  commands: ["gamelive", "game2048", "snakelive", "xolive", "minigame"],
  execute: createXeryuuFeatureAdapter({
    name: "gamelive",
    commands: ["gamelive", "game2048", "snakelive", "xolive", "minigame"],
    sourceFile: "live/gamelive.js",
  }),
};
