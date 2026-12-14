import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ngeroket":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      let waktuu = await clockString(new Date() - global.db.erpg[m.sender].lastrocket)
      if (new Date() - global.db.erpg[m.sender].lastrocket < 259200000) return replyV1(\`Kamu Baru Saja Ke bulan, \${waktuu} Yang Lalu, Kamu dapat pergi Lagi Nanti.\`)

      if (global.db.erpg[m.sender].darahuser < 1) return replyV1('Kamu Lemah, Silahkan Sembuhkan Menggunakan Ramuan/Makanan\\n\\nKetik _.heal_')

      if (global.db.erpg[m.sender].darahuser <= 70) return replyV1(\`Health Kamu \${global.db.erpg[m.sender].darahuser}%, Minimal health 70% !!\`)
      if (global.db.erpg[m.sender].stamina <= 70) return replyV1(\`Stamina Kamu \${global.db.erpg[m.sender].stamina}, Minimal Stamina 70% !!\`)

      let saldo = await randomNomor(15000, 70000)
      let usrexp = await randomNomor(100, 500)
      let rokit = \`🌕

▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
▒▒▄▄▄▒▒▒█▒▒▒▒▄▒▒▒▒▒▒▒▒
▒█▀█▀█▒█▀█▒▒█▀█▒▄███▄▒
░█▀█▀█░█▀██░█▀█░█▄█▄█░
░█▀█▀█░█▀████▀█░█▄█▄█░
████████▀█████████████
🚀

👨‍🚀 Memulai penerbangan....\`
      let rokit2 = \`🌕

🚀
▒▒▄▄▄▒▒▒█▒▒▒▒▄▒▒▒▒▒▒▒▒
▒█▀█▀█▒█▀█▒▒█▀█▒▄███▄▒
░█▀█▀█░█▀██░█▀█░█▄█▄█░
░█▀█▀█░█▀████▀█░█▄█▄█░
████████▀█████████████

➕ Dalam penerbangan....\`
      let rokit3 = \`🌕🚀

▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒
▒▒▄▄▄▒▒▒█▒▒▒▒▄▒▒▒▒▒▒▒▒
▒█▀█▀█▒█▀█▒▒█▀█▒▄███▄▒
░█▀█▀█░█▀██░█▀█░█▄█▄█░
░█▀█▀█░█▀████▀█░█▄█▄█░
████████▀█████████████

➕ Sampai di tujuan....\`
      let rokit4 = \`🌕🚀

➕ Sukses Mendarat.... 👨‍🚀\`

      let hsl = \`
*—[ Hasil Ngroket \${db.users[m.sender].nama} ]—*
➕ 💹 Uang = [ \${saldo} ]
➕ ✨ Exp = [ \${usrexp} ]
➕ 🎁 Mendarat Selesai = +1\`
      db.users[m.sender].saldo += saldo
      db.users[m.sender].exp += usrexp
      global.db.erpg[m.sender].darahuser -= 70
      global.db.erpg[m.sender].stamina -= 70
      global.db.erpg[m.sender].lastrocket = new Date * 1
      edit5(rokit, rokit2, rokit3, rokit4, hsl)
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ngeroket",
  commands: ["ngeroket"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
