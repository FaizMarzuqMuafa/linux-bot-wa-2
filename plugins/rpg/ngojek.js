import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ngojek":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      if (!text) return replyV1(\`Contoh: \${command} lampung|Jakarta\\n\\n*PENJELASAN*\\n\${command} [dari]|[tujuan] / Lampung ke Jakarta\`)
      if (global.db.erpg[m.sender].stamina < 1) return replyV1(\`Kamu Lemah, stamina kamu \${global.db.erpg[m.sender].stamina}%\\n\\nKetik _.heal_\`)
      const arg1 = args.join(" ")
      const arg2 = arg1.split("|")[0];
      const arg3 = arg1.split("|")[1];
      if (!arg2) return !0
      if (!arg3) return !0
      let hah = ["Udin", "Yono", "Agus", "Asep", "Yanto", "Ahmad", "Riski", "Ridho", "Egy", "Pegi", "Rehan", "Yanti", "Putri", "Rahma", "Ica", "Caca", "Ayu", "Rini", "Lani", "Cika", "Nisa", "Alya", "Fikri", "Edo", "Angga", "Putra", "Yahya", "Fahri", "Fadil", "Aldo", "Resky", "Bela", "Kiki", "Zaki", "Reza", "Kak gem", "Uni bakwan"]
      let orgnya = hah[Math.floor(Math.random() * hah.length)]
      let tk1 = \`\${arg3}
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
⬛⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬜⬜⬛
▫️▫️▫️▫️▫️▫️▫️▫️▫️▫️⬛⬜⬜⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬜⬜⬛
⬛⬜👤⬜⬜⬜⬜⬜⬅️🏍️⬜⬜⬜⬛
⬛🌳🏠⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
\${arg2}

*INFORMASI*
Lokasi awal: \${arg2}
Lokasi tujuan: \${arg3}

\${orgnya}: 👤 (penumpang)
Ojek: 🏍️ \${db.users[m.sender].nama}
Status: Ojek sedang diperjalanan\`
      let tk2 = \`\${arg3}
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
⬛⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬜⬜⬛
▫️▫️▫️▫️▫️▫️▫️▫️▫️▫️⬛⬜⬜⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬜⬜⬛
⬛⬜⬜⬜⬜🏍️➡️⬜⬜⬜⬜⬜⬜⬛
⬛🌳🏠⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
\${arg2}

*INFORMASI*
Lokasi awal: \${arg2}
Lokasi tujuan: \${arg3}

\${orgnya}: 👤 (penumpang)
Ojek: 🏍️ \${db.users[m.sender].nama}
Status: Mau ke lokasi tujuan (\${randomNomor(17, 22)}%)\`
      let tk3 = \`\${arg3}
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
⬛⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬜⬜⬛
▫️▫️▫️▫️▫️▫️▫️▫️▫️▫️⬛⬆️⬜⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛🏍️⬜⬛
⬛⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬛
⬛🌳🏠⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
\${arg2}

*INFORMASI*
Lokasi awal: \${arg2}
Lokasi tujuan: \${arg3}

\${orgnya}: 👤 (penumpang)
Ojek: 🏍️ \${db.users[m.sender].nama}
Status: Mau ke lokasi tujuan (\${randomNomor(50, 57)}%)\`
      let tk4 = \`\${arg3}
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
⬛⬜👤🏍️⬜⬜⬜⬜⬜⬜⬜⬜⬜⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬜⬜⬛
▫️▫️▫️▫️▫️▫️▫️▫️▫️▫️⬛⬜⬜⬛
⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬜⬜⬛
⬛⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜⬛
⬛🌳🏠⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛⬛
\${arg2}

*INFORMASI*
Lokasi awal: \${arg2}
Lokasi tujuan: \${arg3}
Status: Sampai ke tujuan\`
      let ong = randomNomor(500, 1000)
      let tk5 = \`*BERHASIL NGOJEK*

Informasi penumpang
Nama: \${orgnya}
Ongkos: \${toRupiah(ong)}

Pendapatan Ngojek
Nama: \${db.users[m.sender].nama}
Money: \${toRupiah(ong)}\`
      db.users[m.sender].saldo += ong
      edit5(tk1, tk2, tk3, tk4, tk5)
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ngojek",
  commands: ["ngojek"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
