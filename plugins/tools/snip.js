import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:snip",
  commands: ["snip"],
  execute: createXeryuuFeatureAdapter({
    name: "snip",
    commands: ["snip"],
    sourceFile: "tools/snip.js",
  }),
};
