import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:bensin",
  commands: ["bensin", "biayaperjalanan", "biayabbm", "bbm", "mudik"],
  execute: createXeryuuFeatureAdapter({
    name: "bensin",
    commands: ["bensin", "biayaperjalanan", "biayabbm", "bbm", "mudik"],
    sourceFile: "ekstra/bensin.js",
  }),
};
