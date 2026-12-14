import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kapal",
  commands: ["kapal", "kapalperang", "battleship"],
  execute: createXeryuuFeatureAdapter({
    name: "kapal",
    commands: ["kapal", "kapalperang", "battleship"],
    sourceFile: "fun/kapal.js",
  }),
};
