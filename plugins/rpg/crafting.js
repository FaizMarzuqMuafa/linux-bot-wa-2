import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "crafting":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      if (text.includes('-')) return replyV1('Nominal Tidak valid!!');
      if (args[0] === "kain") {
        if (!args[1]) return replyV1(\`*Masukan Jumlahnya!*\\n\\nContoh:\\n.craft kain 1\\n\\nUntuk Membuat 1 Lembar Kain Diperlukan *2 Bulu Wolf*.\\n\\nSilahkan Berburu Terlebih Dahulu!\`)
        if (isNaN(args[1])) return replyV1(\`*Jumlah Harus Berupa Angka!*\\n\\nContoh:\\n.craft kain 1\\n\\nUntuk Membuat 1 Lembar Kain Diperlukan *2 Bulu Wolf*.\\n\\nSilahkan Berburu Terlebih Dahulu!\`)
        let bulu = Number(parseInt(args[1]) * 2)
        if (global.db.erpg[m.sender].bulu < bulu) return replyV1(\`*Bulu Wol Kamu (\${global.db.erpg[m.sender].bulu}) Tidak Cukup Untuk Membuat \${args[1]} Lembar Kain*\\n\\nUntuk Membuat 1 Lembar Kain Diperlukan *2 Bulu Wolf*.\\n\\nSilahkan Berburu Terlebih Dahulu!\`)
        global.db.erpg[m.sender].kain += parseInt(args[1])
        global.db.erpg[m.sender].bulu -= bulu
        await replyV1(\`Berhasil Membuat \${args[1]} Lembar Kain, Kamu Mempunyai \${global.db.erpg[m.sender].bulu} Bulu Lagi\`)
      } else if (args[0] === "kapal") {
        if (global.db.erpg[m.sender].kapal) return replyV1('Kamu Sudah Memiliki Kapal!')
        let besi = Number(20)
        let kayu = Number(50)
        let kain = Number(2)
        if (global.db.erpg[m.sender].besi < besi) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Membuat Kapal*\\n\\nUntuk Membuat Kapal Diperlukan *20 Besi, 50 Kayu, 2 Kain*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        if (global.db.erpg[m.sender].kayu < kayu) return replyV1(\`*Kayu Kamu (\${global.db.erpg[m.sender].kayu}) Tidak Cukup Untuk Membuat Kapal*\\n\\nUntuk Membuat Kapal Diperlukan *20 Besi, 50 Kayu, 2 Kain*.\\n\\nSilahkan Nebang/Adventure Terlebih Dahulu!\`)
        if (global.db.erpg[m.sender].kain < kain) return replyV1(\`*Kain Kamu (\${global.db.erpg[m.sender].kain}) Tidak Cukup Untuk Membuat Kapal*\\n\\nUntuk Membuat Kapal Diperlukan *20 Besi, 50 Kayu, 2 Kain*.\\n\\nSilahkan Crafting Kain Terlebih Dahulu!\`)
        global.db.erpg[m.sender].kapal = true
        global.db.erpg[m.sender].besi -= besi
        global.db.erpg[m.sender].kayu -= kayu
        global.db.erpg[m.sender].kain -= kain
        let kapal = \`*Berhasil Membuat Kapal!*\\n\\nSisa Sumberdaya:\\n- Besi: \${global.db.erpg[m.sender].besi}\\n- Kain: \${global.db.erpg[m.sender].kain}\\n- Kayu: \${global.db.erpg[m.sender].kayu}\\n\\n\`
        await conn.sendMessage(m.chat, {
          text: kapal,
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
              title: "RPG-GAME (Pirate Ship)",
              body: 'Build a pirate ship',
              thumbnailUrl: "https://telegra.ph/file/6868733df8aa286682274.jpg",
              sourceUrl: "-",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
      } else if (args[0] === "kapak") {
        if (global.db.erpg[m.sender].kapak) return replyV1('Kamu Sudah Memiliki Kapak!')
        let besi = Number(2)
        let kayu = Number(1)
        if (global.db.erpg[m.sender].besi < besi) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Membuat Kapak*\\n\\nUntuk Membuat Kapak Diperlukan *2 Besi, 1 Kayu*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        if (global.db.erpg[m.sender].kayu < kayu) return replyV1(\`*Kayu Kamu (\${global.db.erpg[m.sender].kayu}) Tidak Cukup Untuk Membuat Kapak*\\n\\nUntuk Membuat Kapak Diperlukan *2 Besi, 1 Kayu*.\\n\\nSilahkan Nebang/Adventure Terlebih Dahulu!\`)
        global.db.erpg[m.sender].kapak = true
        global.db.erpg[m.sender].besi -= besi
        global.db.erpg[m.sender].kayu -= kayu
        let kapak = \`*Berhasil Membuat Kapak!*\\n\\nSisa Sumberdaya:\\n- Besi: \${global.db.erpg[m.sender].besi}\\n- Kayu: \${global.db.erpg[m.sender].kayu}\\n\\n\`
        await conn.sendMessage(m.chat, {
          text: kapak,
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
              title: "RPG-GAME (Tools Crafting)",
              body: 'Making equipment',
              thumbnailUrl: "https://telegra.ph/file/454b6bac735cd5c9e860e.jpg",
              sourceUrl: "-",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
      } else if (args[0] === "rumah") {
        if (!(\`\${global.db.erpg[m.sender].wilayahrumah}\` === \`\${global.db.erpg[m.sender].wilayah}\`)) return replyV1(\`Kamu Saat Ini Sedang Di \${global.db.erpg[m.sender].wilayah}, Kamu Hanya Dapat Membangun Rumah Di Indonesia, Silahkan Kembali Berlayar Ke Indonesia Untuk Membangun Rumah\`)
        if (!args[1]) return replyV1('*Masukan Jumlahnya!*\\n\\nContoh:\\n.craft rumah 1\\n\\nUntuk Membuat 1 Rumah Diperlukan *6 Besi, 20 Kayu*. Pastikan Sumberdaya Kamu Cukup!')
        if (isNaN(args[1])) return replyV1('*Jumlah Harus Berupa Angka!*\\n\\nContoh:\\n.craft rumah 1\\n\\nUntuk Membuat 1 Rumah Diperlukan *6 Besi, 20 Kayu*. Pastikan Sumberdaya Kamu Cukup!')
        let besi = Number(parseInt(args[1]) * 6)
        let kayu = Number(parseInt(args[1]) * 20)
        if (global.db.erpg[m.sender].besi < besi) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Membuat Rumah*\\n\\nUntuk Membuat Rumah Diperlukan *6 Besi, 20 Kayu*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        if (global.db.erpg[m.sender].kayu < kayu) return replyV1(\`*Kayu Kamu (\${global.db.erpg[m.sender].kayu}) Tidak Cukup Untuk Membuat Rumah*\\n\\nUntuk Membuat Rumah Diperlukan *6 Besi, 20 Kayu*.\\n\\nSilahkan Nebang/Adventure Terlebih Dahulu!\`)
        global.db.erpg[m.sender].rumah += parseInt(args[1])
        global.db.erpg[m.sender].besi -= besi
        global.db.erpg[m.sender].kayu -= kayu
        let rumah = \`*Berhasil Membuat \${args[1]} Rumah!*\\n\\nJumlah: \${args[1]} Rumah\\nLetak: Indonesia\\n\\n\`
        await conn.sendMessage(m.chat, {
          text: rumah,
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
              title: "RPG-GAME (House Crafting)",
              body: 'Build a house to rest',
              thumbnailUrl: "https://telegra.ph/file/748043e987c3b38708d44.jpg",
              sourceUrl: "-",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
      } else if (args[0] === "pickaxe") {
        if (global.db.erpg[m.sender].pickaxe) return replyV1('Kamu Sudah Memiliki Pickaxe!')
        let besi = Number(2)
        let kayu = Number(1)
        if (global.db.erpg[m.sender].besi < besi) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Membuat Pickaxe*\\n\\nUntuk Membuat Pickaxe Diperlukan *2 Besi, 1 Kayu*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        if (global.db.erpg[m.sender].kayu < kayu) return replyV1(\`*Kayu Kamu (\${global.db.erpg[m.sender].kayu}) Tidak Cukup Untuk Membuat Pickaxe*\\n\\nUntuk Membuat Pickaxe Diperlukan *2 Besi, 1 Kayu*.\\n\\nSilahkan Nebang/Adventure Terlebih Dahulu!\`)
        global.db.erpg[m.sender].pickaxe = true
        global.db.erpg[m.sender].besi -= besi
        global.db.erpg[m.sender].kayu -= kayu
        let pickaxe = \`*Berhasil Membuat Pickaxe!*\\n\\nSisa Sumberdaya:\\n- Besi: \${global.db.erpg[m.sender].besi}\\n- Kayu: \${global.db.erpg[m.sender].kayu}\\n\\n\`
        await conn.sendMessage(m.chat, {
          text: pickaxe,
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
              title: "RPG-GAME (Tools Crafting)",
              body: 'Making equipment',
              thumbnailUrl: "https://telegra.ph/file/9bd57cb7d6e04a4a51d7c.jpg",
              sourceUrl: "-",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
      } else if (args[0] === "bajuzirah") {
        if (global.db.erpg[m.sender].bzirah) return replyV1('Kamu Sudah Memiliki Baju Zirah!')
        let besi = Number(6)
        let kayu = Number(2)
        let kain = Number(10)
        if (global.db.erpg[m.sender].besi < besi) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Membuat Baju Zirah*\\n\\nUntuk Membuat Baju Zirah Diperlukan *6 Besi, 2 Kayu, 10 Kain*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        if (global.db.erpg[m.sender].kayu < kayu) return replyV1(\`*Kayu Kamu (\${global.db.erpg[m.sender].kayu}) Tidak Cukup Untuk Membuat Baju Zirah*\\n\\nUntuk Membuat Baju Zirah Diperlukan *6 Besi, 2 Kayu, 10 Kain*.\\n\\nSilahkan Nebang/Adventure Terlebih Dahulu!\`)
        if (global.db.erpg[m.sender].kain < kain) return replyV1(\`*Kain Kamu (\${global.db.erpg[m.sender].kain}) Tidak Cukup Untuk Membuat Baju Zirah*\\n\\nUntuk Membuat Baju Zirah Diperlukan *6 Besi, 2 Kayu, 10 Kain*.\\n\\nSilahkan Crafting Kain Terlebih Dahulu!\`)
        global.db.erpg[m.sender].bzirah = true
        global.db.erpg[m.sender].besi -= besi
        global.db.erpg[m.sender].kayu -= kayu
        global.db.erpg[m.sender].kain -= kain
        let bajuzirah = \`*Berhasil Membuat Baju Zirah!*\\n\\nSisa Sumberdaya:\\n- Besi: \${global.db.erpg[m.sender].besi}\\n- Kayu: \${global.db.erpg[m.sender].kayu}\\n- Kain: \${global.db.erpg[m.sender].kain}\\n\\n\`
        await conn.sendMessage(m.chat, {
          text: bajuzirah,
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
              title: "RPG-GAME (Tools Crafting)",
              body: 'Making equipment',
              thumbnailUrl: "https://telegra.ph/file/2a8bf170a5b74aa808078.jpg",
              sourceUrl: "-",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
      } else if (args[0] === "pedang") {
        if (global.db.erpg[m.sender].pedang) return replyV1('Kamu Sudah Memiliki Pedang!')
        let besi = Number(3)
        let kayu = Number(1)
        if (global.db.erpg[m.sender].besi < besi) return replyV1(\`*Besi Kamu (\${global.db.erpg[m.sender].besi}) Tidak Cukup Untuk Membuat Pedang*\\n\\nUntuk Membuat Pedang Diperlukan *3 Besi, 1 Kayu*.\\n\\nSilahkan Mining/Adventure Terlebih Dahulu!\`)
        if (global.db.erpg[m.sender].kayu < kayu) return replyV1(\`*Kayu Kamu (\${global.db.erpg[m.sender].kayu}) Tidak Cukup Untuk Membuat Pedang*\\n\\nUntuk Membuat Pedang Diperlukan *3 Besi, 1 Kayu*.\\n\\nSilahkan Nebang/Adventure Terlebih Dahulu!\`)
        global.db.erpg[m.sender].pedang = true
        global.db.erpg[m.sender].besi -= besi
        global.db.erpg[m.sender].kayu -= kayu
        let pedang = \`*Berhasil Membuat Pedang!*\\n\\nSisa Sumberdaya:\\n- Besi: \${global.db.erpg[m.sender].besi}\\n- Kayu: \${global.db.erpg[m.sender].kayu}\\n\\n\`
        await conn.sendMessage(m.chat, {
          text: pedang,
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
              title: "RPG-GAME (Tools Crafting)",
              body: 'Making equipment',
              thumbnailUrl: "https://telegra.ph/file/0c245751d14b42fe7f3c0.jpg",
              sourceUrl: "-",
              mediaType: 1,
              renderLargerThumbnail: true
            }
          }
        }, {
          quoted: qtoko
        })
      } else {
        let craft = \`*Apa Yang Ingin Kamu Buat?*

  \${vircion} • kapal
  \${vircion} • rumah
  \${vircion} • kapak
  \${vircion} • pickaxe
  \${vircion} • pedang
  \${vircion} • bajuzirah
  \${vircion} • kain

*Contoh:*
.craft kapak\`
        await conn.sendMessage(m.chat, {
          text: craft,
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
              title: "RPG-GAME (Crafting Item)",
              body: 'Make items for survival and adventure',
              thumbnailUrl: "https://telegra.ph/file/fed81e9a280d8a3965d6f.jpg",
              sourceUrl: "-",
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
  name: "command:crafting",
  commands: ["crafting"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
