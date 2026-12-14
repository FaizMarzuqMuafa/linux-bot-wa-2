import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:prioritas",
  commands: ["prioritas", "eisenhower", "matriksprioritas", "prio"],
  execute: createXeryuuFeatureAdapter({
    name: "prioritas",
    commands: ["prioritas", "eisenhower", "matriksprioritas", "prio"],
    sourceFile: "ekstra/prioritas.js",
  }),
};
