import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:igstalk",
  commands: ["igstalk", "igstalklive", "igcek"],
  execute: createXeryuuFeatureAdapter({
    name: "igstalk",
    commands: ["igstalk", "igstalklive", "igcek"],
    sourceFile: "live/igstalklive.js",
  }),
};
