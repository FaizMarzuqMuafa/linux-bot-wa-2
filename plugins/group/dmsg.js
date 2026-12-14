import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:dmsg",
  commands: ["dmsg", "dmsgdel", "dmsgcheck"],
  execute: createXeryuuFeatureAdapter({
    name: "dmsg",
    commands: ["dmsg", "dmsgdel", "dmsgcheck"],
    sourceFile: "group/dmsg.js",
  }),
};
