import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:hafal",
  commands: ["hafal", "flashcard", "kartuhafal", "fc"],
  execute: createXeryuuFeatureAdapter({
    name: "hafal",
    commands: ["hafal", "flashcard", "kartuhafal", "fc"],
    sourceFile: "ekstra/hafal.js",
  }),
};
