import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:breakoutlive",
  commands: ["breakoutlive", "pecahbata"],
  execute: createXeryuuFeatureAdapter({
    name: "breakoutlive",
    commands: ["breakoutlive", "pecahbata"],
    sourceFile: "live/breakoutlive.js",
  }),
};
