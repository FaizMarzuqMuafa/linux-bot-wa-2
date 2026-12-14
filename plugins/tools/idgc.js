import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:idgc",
  commands: ["cekgc", "idgc", "infolinkgc", "idme", "myid"],
  execute: createXeryuuFeatureAdapter({
    name: "idgc",
    commands: ["cekgc", "idgc", "infolinkgc", "idme", "myid"],
    sourceFile: "tools/idgc.js",
  }),
};
