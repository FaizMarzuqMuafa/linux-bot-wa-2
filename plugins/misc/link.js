import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:link",
  commands: ["link", "tautan"],
  execute: createXeryuuFeatureAdapter({
    name: "link",
    commands: ["link", "tautan"],
    sourceFile: "main/link.js",
  }),
};
