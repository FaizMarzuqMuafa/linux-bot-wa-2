import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:webtools",
  commands: ["webtools"],
  execute: createXeryuuFeatureAdapter({
    name: "webtools",
    commands: ["webtools"],
    sourceFile: "tools/webtools.js",
  }),
};
