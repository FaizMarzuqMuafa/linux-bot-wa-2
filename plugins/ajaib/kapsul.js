import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kapsul",
  commands: ["kapsul", "kapsulgrup", "kapsulku", "kapsulbatal", "timecapsule"],
  execute: createXeryuuFeatureAdapter({
    name: "kapsul",
    commands: ["kapsul", "kapsulgrup", "kapsulku", "kapsulbatal", "timecapsule"],
    sourceFile: "ajaib/kapsul.js",
  }),
};
