import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:duel",
  commands: ["duel", "pvp", "arena", "worldboss", "boss", "attackboss", "serangboss"],
  execute: createXeryuuFeatureAdapter({
    name: "duel",
    commands: ["duel", "pvp", "arena", "worldboss", "boss", "attackboss", "serangboss"],
    sourceFile: "rpg/rpgpvp.js",
  }),
};
