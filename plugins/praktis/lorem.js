import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:lorem",
  commands: ["lorem", "loremipsum", "dummytext"],
  execute: createXeryuuFeatureAdapter({
    name: "lorem",
    commands: ["lorem", "loremipsum", "dummytext"],
    sourceFile: "praktis/lorem.js",
  }),
};
