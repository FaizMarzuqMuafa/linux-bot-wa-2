import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:generatorlive",
  commands: ["generatorlive", "generator", "passgen", "paletlive"],
  execute: createXeryuuFeatureAdapter({
    name: "generatorlive",
    commands: ["generatorlive", "generator", "passgen", "paletlive"],
    sourceFile: "live/generatorlive.js",
  }),
};
