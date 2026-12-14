import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:target",
  commands: ["target", "tujuan", "goal", "goals", "tabungantarget"],
  execute: createXeryuuFeatureAdapter({
    name: "target",
    commands: ["target", "tujuan", "goal", "goals", "tabungantarget"],
    sourceFile: "ekstra/target.js",
  }),
};
