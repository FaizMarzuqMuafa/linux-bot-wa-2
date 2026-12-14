import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:sudoku",
  commands: ["sudoku", "sdk"],
  execute: createXeryuuFeatureAdapter({
    name: "sudoku",
    commands: ["sudoku", "sdk"],
    sourceFile: "fun/sudoku.js",
  }),
};
