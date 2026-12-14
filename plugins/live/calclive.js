import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:calclive",
  commands: ["calclive", "kalkulatorpro", "scicalc", "calccard"],
  execute: createXeryuuFeatureAdapter({
    name: "calclive",
    commands: ["calclive", "kalkulatorpro", "scicalc", "calccard"],
    sourceFile: "live/calclive.js",
  }),
};
