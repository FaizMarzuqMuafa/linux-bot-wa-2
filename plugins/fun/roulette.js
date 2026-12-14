import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:roulette",
  commands: ["roulette", "tembak"],
  execute: createXeryuuFeatureAdapter({
    name: "roulette",
    commands: ["roulette", "tembak"],
    sourceFile: "fun/roulette.js",
  }),
};
