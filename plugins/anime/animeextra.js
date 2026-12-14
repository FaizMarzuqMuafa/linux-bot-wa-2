import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:animeextra",
  commands: ["animeextra"],
  execute: createXeryuuFeatureAdapter({
    name: "animeextra",
    commands: ["animeextra"],
    sourceFile: "anime/animeextra.js",
  }),
};
