import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bj",
  commands: ["bj", "blackjack", "tarik", "stand"],
  execute: createXeryuuFeatureAdapter({
    name: "bj",
    commands: ["bj", "blackjack", "tarik", "stand"],
    sourceFile: "fun/blackjack.js",
  }),
};
