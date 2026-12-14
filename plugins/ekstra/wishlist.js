import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:wishlist",
  commands: ["wishlist", "keinginan", "inginbeli", "wish"],
  execute: createXeryuuFeatureAdapter({
    name: "wishlist",
    commands: ["wishlist", "keinginan", "inginbeli", "wish"],
    sourceFile: "ekstra/wishlist.js",
  }),
};
