import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:dompet",
  commands: ["dompet", "kas", "bukukas", "catatkeuangan"],
  execute: createXeryuuFeatureAdapter({
    name: "dompet",
    commands: ["dompet", "kas", "bukukas", "catatkeuangan"],
    sourceFile: "ekstra/dompet.js",
  }),
};
