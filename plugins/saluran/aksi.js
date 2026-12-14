import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:followch",
  commands: ["followch", "unfollowch", "ikutch", "ikutsaluran", "keluarch", "reaksich", "reactsaluran"],
  execute: createXeryuuFeatureAdapter({
    name: "followch",
    commands: ["followch", "unfollowch", "ikutch", "ikutsaluran", "keluarch", "reaksich", "reactsaluran"],
    sourceFile: "saluran/aksi.js",
  }),
};
