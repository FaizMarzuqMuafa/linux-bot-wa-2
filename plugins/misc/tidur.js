import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tidur":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)

      let waktuu = await clockString(new Date() - global.db.erpg[m.sender].lasttidur)
      if (new Date() - global.db.erpg[m.sender].lasttidur < 14400000) return replyV1(\`Kamu Baru Saja Tidur, \${waktuu} Yang Lalu, Kamu dapat Tidur Lagi Nanti.\`)

      let drhstam = await randomNomor(70, 100)
      let tidur = await randomNomor(3, 14)
      await replyV1(\`Kamu tidur selama \${tidur} jam
Darah dan stamina kamu bertambah
sebanyak \${drhstam}%\`)
      global.db.erpg[m.sender].darahuser += drhstam
      global.db.erpg[m.sender].stamina += drhstam
      global.db.erpg[m.sender].lasttidur = new Date * 1
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tidur",
  commands: ["tidur"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
