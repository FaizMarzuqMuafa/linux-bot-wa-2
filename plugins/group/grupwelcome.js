import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:setwelcome",
  commands: ["setwelcome", "welcome", "goodbye", "setgoodbye", "resetwelcome", "resetgoodbye", "cekwelcome"],
  execute: createXeryuuFeatureAdapter({
    name: "setwelcome",
    commands: ["setwelcome", "welcome", "goodbye", "setgoodbye", "resetwelcome", "resetgoodbye", "cekwelcome"],
    sourceFile: "group/grupwelcome.js",
  }),
};
