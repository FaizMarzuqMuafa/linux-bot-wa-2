import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:ghsearch",
  commands: ["ghsearch", "ghdl", "carigithub", "ghcari", "unduhrepo"],
  execute: createXeryuuFeatureAdapter({
    name: "ghsearch",
    commands: ["ghsearch", "ghdl", "carigithub", "ghcari", "unduhrepo"],
    sourceFile: "tools/ghsearch.js",
  }),
};
