import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:apikey",
  commands: ["apikey", "setkey", "apikeys", "penyedia"],
  execute: createXeryuuFeatureAdapter({
    name: "apikey",
    commands: ["apikey", "setkey", "apikeys", "penyedia"],
    sourceFile: "owner/apikey.js",
  }),
};
