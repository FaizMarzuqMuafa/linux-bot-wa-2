import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mengaji":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      let waktuu = await clockString(new Date() - global.db.erpg[m.sender].lastngaji)
      if (new Date() - global.db.erpg[m.sender].lastngaji < 14400000) return replyV1(\`Kamu Baru Saja \${command}, \${waktuu} Yang Lalu, Tunggu Lagi Setelah selesai.\`)
      let uang = randomNomor(3000, 6000)
      let expget = randomNomor(3000, 5000)
      await replyV1('Mencari Guru Ngaji....')
      await sleep(7000)
      await replyV1('Ketemu ustadz..')
      await sleep(4000)
      await replyV1('Diajarin tajwid')
      await sleep(3000)
      await replyV1('Ngasih tau, kalo qalqalah itu dipantulkan')
      await sleep(3000)
      await replyV1(\`*—[ Hasil Ngaji ]—*
➕💹 Uang jajan: \${uang}
➕✨ Exp: \${expget}
➕🤬 Dimarahin: -1\`)
      db.users[m.sender].saldo += uang
      db.users[m.sender].exp += expget
      global.db.erpg[m.sender].lastngaji = new Date * 1
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:mengaji",
  commands: ["mengaji"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
