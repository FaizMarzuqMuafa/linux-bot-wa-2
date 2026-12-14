import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "polisi":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      if (global.db.erpg[m.sender].stamina <= 70) return replyV1(\`Stamina Kamu \${global.db.erpg[m.sender].stamina}, Minimal Stamina 70% !!\`)

      let uang = await randomNomor(7000, 25000)
      let stamina = await randomNomor(69, 85)

      let polic1 = 'Berpatroli...'
      let polic2 = 'Kamu menemukan maling...'
      let polic3 = 'Mengejar Maling'
      let polic4 = 'Maling Tertangkap.'
      let polic5 = \`Kamu membawa maling tersebut
ke kantor polisi, dan
kamu mendapatkan

uang : \${uang}

Stamina terpakai: \${stamina}\`
      edit5(polic1, polic2, polic3, polic4, polic5)
      db.users[m.sender].saldo += uang
      global.db.erpg[m.sender].stamina -= stamina
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:polisi",
  commands: ["polisi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
