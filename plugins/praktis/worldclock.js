import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:jam",
  commands: ["jam", "worldclock", "jamdunia", "konversijam", "zonawaktu"],
  execute: createXeryuuFeatureAdapter({
    name: "jam",
    commands: ["jam", "worldclock", "jamdunia", "konversijam", "zonawaktu"],
    sourceFile: "praktis/worldclock.js",
  }),
};
