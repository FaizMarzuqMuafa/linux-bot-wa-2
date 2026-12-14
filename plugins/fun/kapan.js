import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kapan",
  commands: ["kapan"],
  execute: createXeryuuFeatureAdapter({
    name: "kapan",
    commands: ["kapan"],
    sourceFile: "fun/kapan.js",
  }),
};
