import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:hangman",
  commands: ["hangman", "huruf", "kata", "hmenyerah"],
  execute: createXeryuuFeatureAdapter({
    name: "hangman",
    commands: ["hangman", "huruf", "kata", "hmenyerah"],
    sourceFile: "fun/hangman.js",
  }),
};
