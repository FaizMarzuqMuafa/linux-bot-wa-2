import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pasif",
  commands: ["pasif", "otomatis", "fiturpasif", "autofitur"],
  execute: createXeryuuFeatureAdapter({
    name: "pasif",
    commands: ["pasif", "otomatis", "fiturpasif", "autofitur"],
    sourceFile: "group/pasif.js",
  }),
};
