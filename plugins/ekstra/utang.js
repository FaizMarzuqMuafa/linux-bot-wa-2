import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:utang",
  commands: ["utang", "hutang", "piutang", "kasbon"],
  execute: createXeryuuFeatureAdapter({
    name: "utang",
    commands: ["utang", "hutang", "piutang", "kasbon"],
    sourceFile: "ekstra/utang.js",
  }),
};
