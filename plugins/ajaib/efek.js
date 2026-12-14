import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:efek",
  commands: ["efek"],
  execute: createXeryuuFeatureAdapter({
    name: "efek",
    commands: ["efek"],
    sourceFile: "ajaib/efek.js",
  }),
};
