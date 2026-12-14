import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:xeryuupanel",
  commands: ["xeryuupanel", "dpanel", "panelmenu", "ramlist", "tutorial"],
  execute: createXeryuuFeatureAdapter({
    name: "xeryuupanel",
    commands: ["xeryuupanel", "dpanel", "panelmenu", "ramlist", "tutorial"],
    sourceFile: "panel/xeryuupanel.js",
  }),
};
