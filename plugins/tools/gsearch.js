import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:gsearch",
  commands: ["gsearch", "goog", "carigoogle", "websearch"],
  execute: createXeryuuFeatureAdapter({
    name: "gsearch",
    commands: ["gsearch", "goog", "carigoogle", "websearch"],
    sourceFile: "tools/gsearch.js",
  }),
};
