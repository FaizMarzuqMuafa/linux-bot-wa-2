import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:gelar",
  commands: ["gelar", "gelarku", "gelarlist", "settitle", "pakaigelar", "rebirth", "lahirkembali"],
  execute: createXeryuuFeatureAdapter({
    name: "gelar",
    commands: ["gelar", "gelarku", "gelarlist", "settitle", "pakaigelar", "rebirth", "lahirkembali"],
    sourceFile: "rpg/rpgtitle.js",
  }),
};
