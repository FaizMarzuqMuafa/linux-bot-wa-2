import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:owner",
  commands: ["owner", "creator", "links", "kontak"],
  execute: createXeryuuFeatureAdapter({
    name: "owner",
    commands: ["owner", "creator", "links", "kontak"],
    sourceFile: "main/owner.js",
  }),
};
