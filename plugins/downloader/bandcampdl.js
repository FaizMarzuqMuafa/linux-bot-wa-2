import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bandcampdl",
  commands: ["bandcampdl", "bcdl"],
  execute: createXeryuuFeatureAdapter({
    name: "bandcampdl",
    commands: ["bandcampdl", "bcdl"],
    sourceFile: "unduh/bandcampdl.js",
  }),
};
