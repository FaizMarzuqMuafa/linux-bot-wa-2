import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:kuis",
  commands: ["kuis", "trivia", "kuisnyerah"],
  execute: createXeryuuFeatureAdapter({
    name: "kuis",
    commands: ["kuis", "trivia", "kuisnyerah"],
    sourceFile: "ekstra/kuis.js",
  }),
};
