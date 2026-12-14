import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:topdf",
  commands: ["topdf", "pdf", "jadipdf", "fotokepdf", "tekskepdf"],
  execute: createXeryuuFeatureAdapter({
    name: "topdf",
    commands: ["topdf", "pdf", "jadipdf", "fotokepdf", "tekskepdf"],
    sourceFile: "tools/topdf.js",
  }),
};
