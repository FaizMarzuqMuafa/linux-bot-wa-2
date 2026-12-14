import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ultah",
  commands: ["bday", "ulangtahun", "birthday"],
  execute: createXeryuuFeatureAdapter({
    name: "ultah",
    commands: ["bday", "ulangtahun", "birthday"],
    sourceFile: "group/ultah.js",
  }),
};
