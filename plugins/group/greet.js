import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:greet",
  commands: ["greet", "sambutan", "sambut"],
  execute: createXeryuuFeatureAdapter({
    name: "greet",
    commands: ["greet", "sambutan", "sambut"],
    sourceFile: "group/greet.js",
  }),
};
