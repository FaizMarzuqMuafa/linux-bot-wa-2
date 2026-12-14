import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:sambungkata",
  commands: ["sambungkata", "sambung", "sambungstop", "wordchain"],
  execute: createXeryuuFeatureAdapter({
    name: "sambungkata",
    commands: ["sambungkata", "sambung", "sambungstop", "wordchain"],
    sourceFile: "ekstra/sambungkata.js",
  }),
};
