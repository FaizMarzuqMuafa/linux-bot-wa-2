import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratvid2",
  commands: ["bratvid2", "bratv2"],
  execute: createXeryuuFeatureAdapter({
    name: "bratvid2",
    commands: ["bratvid2", "bratv2"],
    sourceFile: "sticker/bratvid2.js",
  }),
};
