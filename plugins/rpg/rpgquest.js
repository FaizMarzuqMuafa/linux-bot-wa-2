import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:quest",
  commands: ["quest", "claimquest", "klaim", "toprpg", "toplevel", "topgold", "topkill"],
  execute: createXeryuuFeatureAdapter({
    name: "quest",
    commands: ["quest", "claimquest", "klaim", "toprpg", "toplevel", "topgold", "topkill"],
    sourceFile: "rpg/rpgquest.js",
  }),
};
