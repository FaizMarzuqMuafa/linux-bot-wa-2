import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:persen",
  commands: ["persen", "statistik", "stat2", "kuadrat", "romawi", "basis", "angkaromawi", "rataan"],
  execute: createXeryuuFeatureAdapter({
    name: "persen",
    commands: ["persen", "statistik", "stat2", "kuadrat", "romawi", "basis", "angkaromawi", "rataan"],
    sourceFile: "ekstra/matematika2.js",
  }),
};
