import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:weton",
  commands: ["weton", "zodiak", "bintang", "shio"],
  execute: createXeryuuFeatureAdapter({
    name: "weton",
    commands: ["weton", "zodiak", "bintang", "shio"],
    sourceFile: "dunia/mistik.js",
  }),
};
