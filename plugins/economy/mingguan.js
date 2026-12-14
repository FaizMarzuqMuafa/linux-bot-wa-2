import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "mingguan":
{

      try {
        let waktuu = await clockString(new Date() - global.db.erpg[m.sender].weeklyclaim)
        if (new Date() - global.db.erpg[m.sender].weeklyclaim < 604800000) return replyV1(\`Kamu Baru Saja Claim \${command}, \${waktuu} Yang Lalu, Claim Lagi Setelah 1 Minggu.\`)
        let saldo = await randomNomor(1000, 10000)
        let limit = await randomNomor(20, 100)
        global.db.erpg[m.sender].weeklyclaim = new Date * 1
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
  name: "command:mingguan",
  commands: ["mingguan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
