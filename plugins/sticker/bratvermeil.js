import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bratvermeil",
  commands: ["bratvermeil"],
  execute: createXeryuuFeatureAdapter({
    name: "bratvermeil",
    commands: ["bratvermeil"],
    sourceFile: "sticker/bratvermeil.js",
  }),
};
