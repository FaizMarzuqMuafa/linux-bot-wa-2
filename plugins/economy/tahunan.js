import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tahunan":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      try {
        let waktuu = await clockString(new Date() - global.db.erpg[m.sender].yearlyclaim)
        if (new Date() - global.db.erpg[m.sender].yearlyclaim < 31536000000) return replyV1(\`Kamu Baru Saja Claim \${command}, \${waktuu} Yang Lalu, Claim Lagi Setelah 1 Tahun.\`)
        let saldo = await randomNomor(600000, 6000000)
        let limit = await randomNomor(4000, 24000)
        global.db.erpg[m.sender].yearlyclaim = new Date * 1
        db.users[m.sender].saldo += saldo
        db.users[m.sender].limit += limit
        await replyV1(\`Selamat Kamu Mendapatkan:\\n\\n*🎁 HADIAH*\\n- + Rp \${saldo} \\n- + \${limit} Limit\\n\\n\`)
      } catch (err) {
        console.error(err);
        await replyV1('Terjadi kesalahan: ' + err);
      }
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tahunan",
  commands: ["tahunan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
