import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bulanan":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      try {
        let waktuu = await clockString(new Date() - global.db.erpg[m.sender].monthlyclaim)
        if (new Date() - global.db.erpg[m.sender].monthlyclaim < 5184000000) return replyV1(\`Kamu Baru Saja Claim \${command}, \${waktuu} Yang Lalu, Claim Lagi Setelah 1 Bulan.\`)
        let saldo = await randomNomor(5000, 50000)
        let limit = await randomNomor(30, 200)
        global.db.erpg[m.sender].monthlyclaim = new Date * 1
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
  name: "command:bulanan",
  commands: ["bulanan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
