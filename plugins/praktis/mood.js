import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:mood",
  commands: ["mood", "jurnal", "moodtracker", "jurnalmood"],
  execute: createXeryuuFeatureAdapter({
    name: "mood",
    commands: ["mood", "jurnal", "moodtracker", "jurnalmood"],
    sourceFile: "praktis/mood.js",
  }),
};
