import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:takaran",
  commands: ["takaran", "oven", "skalaresep", "resepskala"],
  execute: createXeryuuFeatureAdapter({
    name: "takaran",
    commands: ["takaran", "oven", "skalaresep", "resepskala"],
    sourceFile: "praktis/takaran.js",
  }),
};
