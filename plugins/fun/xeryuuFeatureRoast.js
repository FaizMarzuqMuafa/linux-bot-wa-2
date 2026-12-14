import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:roast",
  commands: ["puji", "pilihan", "angka"],
  execute: createXeryuuFeatureAdapter({
    name: "roast",
    commands: ["puji", "pilihan", "angka"],
    sourceFile: "fun/roast.js",
  }),
};
