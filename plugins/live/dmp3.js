import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:dmp3",
  commands: ["dmp3", "xeryuump3", "kirimlagu", "dlagu"],
  execute: createXeryuuFeatureAdapter({
    name: "dmp3",
    commands: ["dmp3", "xeryuump3", "kirimlagu", "dlagu"],
    sourceFile: "live/dmp3.js",
  }),
};
