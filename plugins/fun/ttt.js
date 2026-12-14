import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ttt",
  commands: ["ttt", "tictactoe", "xo", "oxo"],
  execute: createXeryuuFeatureAdapter({
    name: "ttt",
    commands: ["ttt", "tictactoe", "xo", "oxo"],
    sourceFile: "fun/ttt.js",
  }),
};
