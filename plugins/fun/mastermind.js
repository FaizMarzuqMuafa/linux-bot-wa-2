import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:mastermind",
  commands: ["mastermind", "bullcow", "tebakangka4"],
  execute: createXeryuuFeatureAdapter({
    name: "mastermind",
    commands: ["mastermind", "bullcow", "tebakangka4"],
    sourceFile: "fun/mastermind.js",
  }),
};
