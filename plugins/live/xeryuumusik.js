import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:xeryuumusik",
  commands: ["xeryuumusik", "dmusik", "musikxeryuu", "dionmusik", "dmp"],
  execute: createXeryuuFeatureAdapter({
    name: "xeryuumusik",
    commands: ["xeryuumusik", "dmusik", "musikxeryuu", "dionmusik", "dmp"],
    sourceFile: "live/xeryuumusik.js",
  }),
};
