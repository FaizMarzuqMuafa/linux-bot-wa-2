import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:gempa",
  commands: ["gempa", "infogempa", "bmkg", "gempaterkini"],
  execute: createXeryuuFeatureAdapter({
    name: "gempa",
    commands: ["gempa", "infogempa", "bmkg", "gempaterkini"],
    sourceFile: "dunia/gempa.js",
  }),
};
