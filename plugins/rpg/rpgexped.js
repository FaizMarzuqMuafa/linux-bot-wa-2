import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:expedisi",
  commands: ["expedisi", "ekspedisi", "exped", "klaimexp", "ambilexp", "misiluar"],
  execute: createXeryuuFeatureAdapter({
    name: "expedisi",
    commands: ["expedisi", "ekspedisi", "exped", "klaimexp", "ambilexp", "misiluar"],
    sourceFile: "rpg/rpgexped.js",
  }),
};
