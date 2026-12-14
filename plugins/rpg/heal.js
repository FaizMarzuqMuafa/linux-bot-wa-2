import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "heal":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      if (global.db.erpg[m.sender].potion < 1) return replyV1(\`Potion Kamu Habis\\nKetik .buy potion 1\`)

      let health = await randomNomor(34, 89)
      let stamina = await randomNomor(55, .78)

      global.db.erpg[m.sender].potion -= 1
      global.db.erpg[m.sender].darahuser += health
      global.db.erpg[m.sender].stamina += stamina
      await replyV1(\`Berhasil Memulihkan Dengan Potion
Health: +\${health}
Stamina: +\${stamina}\`)
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:heal",
  commands: ["heal"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
