import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tagall",
  commands: ["everyone"],
  execute: createXeryuuFeatureAdapter({
    name: "tagall",
    commands: ["everyone"],
    sourceFile: "group/tagall.js",
  }),
};
