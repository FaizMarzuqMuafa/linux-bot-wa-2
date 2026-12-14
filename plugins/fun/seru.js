import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:truth",
  commands: ["truth", "dare", "tod", "ship", "jodoh", "cekkhodam", "rate", "seberapa"],
  execute: createXeryuuFeatureAdapter({
    name: "truth",
    commands: ["truth", "dare", "tod", "ship", "jodoh", "cekkhodam", "rate", "seberapa"],
    sourceFile: "fun/seru.js",
  }),
};
