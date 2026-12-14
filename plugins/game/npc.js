import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:npc",
  commands: ["npc", "npclist", "daftarnpc", "talk", "chat", "bicara", "npcreset", "resetnpc", "gift", "kasih", "bond", "hubungan", "relasi"],
  execute: createXeryuuFeatureAdapter({
    name: "npc",
    commands: ["npc", "npclist", "daftarnpc", "talk", "chat", "bicara", "npcreset", "resetnpc", "gift", "kasih", "bond", "hubungan", "relasi"],
    sourceFile: "npc/npc.js",
  }),
};
