import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:qrwifi",
  commands: ["qrwifi", "wifiqr", "qrjaringan"],
  execute: createXeryuuFeatureAdapter({
    name: "qrwifi",
    commands: ["qrwifi", "wifiqr", "qrjaringan"],
    sourceFile: "ekstra/qrwifi.js",
  }),
};
