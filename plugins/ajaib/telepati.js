import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:telepati",
  commands: ["telepati", "bacapikiran", "sihir", "mindread"],
  execute: createXeryuuFeatureAdapter({
    name: "telepati",
    commands: ["telepati", "bacapikiran", "sihir", "mindread"],
    sourceFile: "ajaib/telepati.js",
  }),
};
