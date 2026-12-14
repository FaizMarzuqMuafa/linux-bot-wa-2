import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:berita",
  commands: ["berita", "news", "beritaterkini", "headline"],
  execute: createXeryuuFeatureAdapter({
    name: "berita",
    commands: ["berita", "news", "beritaterkini", "headline"],
    sourceFile: "dunia/berita.js",
  }),
};
