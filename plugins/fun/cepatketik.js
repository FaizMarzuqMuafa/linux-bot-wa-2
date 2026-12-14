import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:cepatketik",
  commands: ["cepatketik", "typerace", "ketikcepat", "adumengetik"],
  execute: createXeryuuFeatureAdapter({
    name: "cepatketik",
    commands: ["cepatketik", "typerace", "ketikcepat", "adumengetik"],
    sourceFile: "fun/cepatketik.js",
  }),
};
