import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:notulen",
  commands: ["notulen", "rapat", "notulensi", "meeting"],
  execute: createXeryuuFeatureAdapter({
    name: "notulen",
    commands: ["notulen", "rapat", "notulensi", "meeting"],
    sourceFile: "group/notulen.js",
  }),
};
