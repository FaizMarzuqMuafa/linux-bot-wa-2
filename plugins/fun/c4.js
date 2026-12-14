import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:c4",
  commands: ["c4", "connect4", "connectfour", "empatsejajar"],
  execute: createXeryuuFeatureAdapter({
    name: "c4",
    commands: ["c4", "connect4", "connectfour", "empatsejajar"],
    sourceFile: "fun/c4.js",
  }),
};
