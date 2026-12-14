import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:diary",
  commands: ["diary", "harian", "bukuharian", "jurnaltulis"],
  execute: createXeryuuFeatureAdapter({
    name: "diary",
    commands: ["diary", "harian", "bukuharian", "jurnaltulis"],
    sourceFile: "ekstra/diary.js",
  }),
};
