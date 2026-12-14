import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:topik",
  commands: ["topik", "icebreaker", "teka", "tekamenyerah"],
  execute: createXeryuuFeatureAdapter({
    name: "topik",
    commands: ["topik", "icebreaker", "teka", "tekamenyerah"],
    sourceFile: "fun/icebreaker.js",
  }),
};
