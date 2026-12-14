import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bekerja":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      if (global.db.erpg[m.sender].stamina < 1) return replyV1(\`Kamu Lemah, stamina kamu \${global.db.erpg[m.sender].stamina}%\\n\\nKetik _.heal_\`)
      let type = (args[0] || '').toLowerCase()
      let time = global.db.erpg[m.sender].lastkerja + 600000
      let timersValue = (new Date - global.db.erpg[m.sender].lastkerja)
      let timersLocal = (0 - timersValue)
      let timers = clockString(timersLocal)
      let penumpan = ['mas mas', 'bapak bapak', 'cewe sma', 'bocil epep', 'emak emak']
      let penumpang = await pickRandom(penumpan)
      let daganga = ['wortel', 'sawi', 'selada', 'tomat', 'seledri', 'cabai', 'daging', 'ikan', 'ayam']
      let dagangan = await pickRandom(daganga)
      let pasie = ['sakit kepala', 'cedera', 'luka bakar', 'patah tulang']
      let pasien = await pickRandom(pasie)
      let pane = ['Wortel', 'Kubis', 'stowbery', 'teh', 'padi', 'jeruk', 'pisang', 'semangka', 'durian', 'rambutan']
      let panen = await pickRandom(pane)
      let bengke = ['mobil', 'motor', 'becak', 'bajai', 'bus', 'angkot', 'becak', 'sepeda']
      let bengkel = await pickRandom(bengke)
      let ruma = ['Membangun Rumah', 'Membangun Gedung', 'Memperbaiki Rumah', 'Memperbaiki Gedung', 'Membangun Fasilitas Umum', 'Memperbaiki Fasilitas Umum']
      let rumah = await pickRandom(ruma)

      switch (type) {
      case 'ojek':
        if (new Date - global.db.erpg[m.sender].lastkerja < 600000) return replyV1(\`Kamu sudah bekerja\\nSaatnya istirahat selama \${clockString(time - new Date())}\`)
        let hasilojek = Math.floor(Math.random() * 10000)
        replyV1(\`Kamu Sudah Mengantarkan *\${penumpang}* 🚗\\nDan mendapatkan uang senilai *Rp \${hasilojek} 💰*\`).then(() => {
          db.users[m.sender].saldo += hasilojek
          global.db.erpg[m.sender].lastkerja = new Date * 1
        })
        break
      case 'pedagang':
        if (new Date - global.db.erpg[m.sender].lastkerja < 600000) return replyV1(\`Kamu sudah bekerja\\nSaatnya istirahat selama\\n🕜 \${clockString(time - new Date())}\`)
        let hasildagang = Math.floor(Math.random() * 10000)
        replyV1(\`Ada pembeli yg membeli *\${dagangan}* 🛒\\nDan mendapatkan uang senilai *Rp \${hasildagang} 💰*\`).then(() => {
          db.users[m.sender].saldo += hasildagang
          global.db.erpg[m.sender].lastkerja = new Date * 1
        })
        break
      case 'dokter':
        if (new Date - global.db.erpg[m.sender].lastkerja < 600000) return replyV1(\`Kamu sudah bekerja\\nSaatnya istirahat selama\\n🕜 \${clockString(time - new Date())}\`)
        let hasildokter = Math.floor(Math.random() * 10000)
        replyV1(\`Kamu menyembuhkan pasien *\${pasien}* 💉\\nDan mendapatkan uang senilai *Rp \${hasildokter}* 💰\`).then(() => {
          db.users[m.sender].saldo += hasildokter
          global.db.erpg[m.sender].lastkerja = new Date * 1
        })
        break
      case 'petani':
        if (new Date - global.db.erpg[m.sender].lastkerja < 600000) return replyV1(\`Kamu sudah bekerja\\nSaatnya istirahat selama\\n🕜 \${clockString(time - new Date())}\`)
        let hasiltani = Math.floor(Math.random() * 10000)
        replyV1(\`\${panen} Sudah Panen !🌽 Dan menjualnya 🧺\\nDan mendapatkan uang senilai Rp *\${hasiltani} 💰*\`).then(() => {
          db.users[m.sender].saldo += hasiltani
          global.db.erpg[m.sender].lastkerja = new Date * 1
        })
        break
      case 'montir':
        if (new Date - global.db.erpg[m.sender].lastkerja < 600000) return replyV1(\`Kamu sudah bekerja\\nSaatnya istirahat selama\\n🕜 \${clockString(time - new Date())}\`)
        let hasilmontir = Math.floor(Math.random() * 10000)
        replyV1(\`Kamu Baru saja mendapatkan pelanggan dan memperbaiki *\${bengkel} 🔧*\\nDan kamu mendapatkan uang senilai *Rp \${hasilmontir}* 💰\`).then(() => {
          db.users[m.sender].saldo += hasilmontir
          global.db.erpg[m.sender].lastkerja = new Date * 1
        })
        break
      case 'kuli':
        if (new Date - global.db.erpg[m.sender].lastkerja < 600000) return replyV1(\`Kamu sudah bekerja\\nSaatnya istirahat selama\\n🕜 \${clockString(time - new Date())}\`)
        let hasilkuli = Math.floor(Math.random() * 10000)
        replyV1(\`Kamu baru saja selesai \${rumah} 🔨\\nDan mendapatkan uang senilai *Rp \${hasilkuli} 💰*\`).then(() => {
          db.users[m.sender].saldo += hasilkuli
          global.db.erpg[m.sender].lastkerja = new Date * 1
        })
        break
      default:
        let teks = \`
*💼 RPG - KERJA 💼*

*Select you job* :
  \${vircion} • montir
  \${vircion} • kuli
  \${vircion} • petani
  \${vircion} • dokter
  \${vircion} • pedagang
  \${vircion} • ojek

*Contoh* :
\${command} kuli\`
        conn.sendMessage(m.chat, {
          text: teks,
          contextInfo: {
            mentionedJid: [m.sender],
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: null + "@newsletter",
              serverMessageId: null,
              newsletterName: \`\${global.botname}\`
            },
            externalAdReply: {
              title: "RPG - JOB SIMULATOR",
              body: 'Choose a job and enjoy the results',
              thumbnailUrl: "https://pomf2.lain.la/f/x1pvc1mq.jpg",
              sourceUrl: "tes",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
      }
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:bekerja",
  commands: ["bekerja"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
