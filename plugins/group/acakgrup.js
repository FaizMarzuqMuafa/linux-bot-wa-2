import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:acakmember",
  commands: ["acakmember", "kelompok", "pasangan", "giliran", "arisan", "couple"],
  execute: createXeryuuFeatureAdapter({
    name: "acakmember",
    commands: ["acakmember", "kelompok", "pasangan", "giliran", "arisan", "couple"],
    sourceFile: "group/acakgrup.js",
  }),
};
