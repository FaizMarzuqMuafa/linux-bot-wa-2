import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:tarot",
  commands: ["tarot", "tarik3"],
  execute: createXeryuuFeatureAdapter({
    name: "tarot",
    commands: ["tarot", "tarik3"],
    sourceFile: "fun/tarot.js",
  }),
};
