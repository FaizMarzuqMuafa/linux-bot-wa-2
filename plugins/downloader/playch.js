import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:playch",
  commands: ["playch", "playchannel", "playsaluran", "kirimch", "chplay"],
  execute: createXeryuuFeatureAdapter({
    name: "playch",
    commands: ["playch", "playchannel", "playsaluran", "kirimch", "chplay"],
    sourceFile: "unduh/playch.js",
  }),
};
