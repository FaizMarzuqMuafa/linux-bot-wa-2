import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:slot",
  commands: ["slot", "slots", "mesinslot"],
  execute: createXeryuuFeatureAdapter({
    name: "slot",
    commands: ["slot", "slots", "mesinslot"],
    sourceFile: "fun/slot.js",
  }),
};
