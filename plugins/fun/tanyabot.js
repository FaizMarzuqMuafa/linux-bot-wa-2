import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:apakah",
  commands: ["apakah", "kapankah", "siapakah", "berapakah", "8ball", "bolasihir"],
  execute: createXeryuuFeatureAdapter({
    name: "apakah",
    commands: ["apakah", "kapankah", "siapakah", "berapakah", "8ball", "bolasihir"],
    sourceFile: "fun/tanyabot.js",
  }),
};
