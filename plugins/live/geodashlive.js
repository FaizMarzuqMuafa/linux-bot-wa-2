import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:geodashlive",
  commands: ["geodashlive", "geodash", "gdlive", "dashlive"],
  execute: createXeryuuFeatureAdapter({
    name: "geodashlive",
    commands: ["geodashlive", "geodash", "gdlive", "dashlive"],
    sourceFile: "live/geodashlive.js",
  }),
};
