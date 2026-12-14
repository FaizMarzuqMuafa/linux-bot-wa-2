import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:acakan",
  commands: ["acakan", "spin", "bagitim", "urutan"],
  execute: createXeryuuFeatureAdapter({
    name: "acakan",
    commands: ["acakan", "spin", "bagitim", "urutan"],
    sourceFile: "praktis/acakan.js",
  }),
};
