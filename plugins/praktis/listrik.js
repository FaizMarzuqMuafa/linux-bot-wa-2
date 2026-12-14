import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:listrik",
  commands: ["listrik", "biayalistrik", "kwh", "tagihanlistrik"],
  execute: createXeryuuFeatureAdapter({
    name: "listrik",
    commands: ["listrik", "biayalistrik", "kwh", "tagihanlistrik"],
    sourceFile: "praktis/listrik.js",
  }),
};
