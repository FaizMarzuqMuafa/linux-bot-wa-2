import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:typinglive",
  commands: ["typinglive", "typing", "ngetik", "typingtest"],
  execute: createXeryuuFeatureAdapter({
    name: "typinglive",
    commands: ["typinglive", "typing", "ngetik", "typingtest"],
    sourceFile: "live/typinglive.js",
  }),
};
