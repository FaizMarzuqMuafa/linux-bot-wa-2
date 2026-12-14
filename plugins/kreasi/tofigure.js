import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tofigure",
  commands: ["jadifigure", "figurin", "figure"],
  execute: createXeryuuFeatureAdapter({
    name: "tofigure",
    commands: ["jadifigure", "figurin", "figure"],
    sourceFile: "kreasi/tofigure.js",
  }),
};
