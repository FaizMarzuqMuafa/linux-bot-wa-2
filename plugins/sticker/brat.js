import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:brat",
  commands: ["bratmenu"],
  execute: createXeryuuFeatureAdapter({
    name: "brat",
    commands: ["bratmenu"],
    sourceFile: "sticker/brat.js",
  }),
};
