/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const REG = require('../../lib/regdb'), card = require('../../lib/citycard')
const digits = (s) => String(s || '').replace(/[^0-9]/g, '')
const fmtDate = (ms) => new Date(ms).toLocaleDateString('id-ID', { timeZone: require('../../lib/settingsdb').get('timezone'), day: 'numeric', month: 'long', year: 'numeric' })

module.exports = {
  name: 'daftar', alias: ['register', 'reg', 'verif', 'verifikasi', 'setuju', 'cekreg', 'statusreg'],
  category: 'main', cmds: ['daftar', 'verif', 'setuju', 'cekreg'],
  desc: 'Daftar agar bisa memakai bot (captcha + persetujuan owner, hanya di grup)',
  noReg: true, noLimit: true,
  run: async ({ sock, m, reply, text, command, prefix, isGroup, isCreator, botNumber, pushname }) => {
    const jid = m.sender
    const botNo = digits(botNumber), ownerNo = digits((global.owner || [])[0] || global.ownerInfo?.number)

    if (['cekreg', 'statusreg'].includes(command)) {
      const u = REG.getUser(jid)
      if (u) return reply(`✅ *TERDAFTAR*\n\nNama   : ${u.name}\nUmur   : ${u.age}\nSeri   : ${u.serial}\nSejak  : ${fmtDate(u.at)}`)
      const f = REG.getFlow(jid)
      if (f && f.step === 'owner') return reply(`⏳ *MENUNGGU OWNER*\nID kamu: *REG-${f.id}*\nLaporkan ID ini ke owner: https://wa.me/${ownerNo}?text=${encodeURIComponent('Halo owner, saya mau menyelesaikan registrasi. ID: REG-' + f.id)}`)
      if (f) return reply(`Pendaftaranmu sedang berjalan (langkah: ${f.step === 'captcha' ? 'captcha → *.verif KODE*' : 'persetujuan → *.setuju kalimat*'}).`)
      return reply(`Kamu belum terdaftar. Ketik *${prefix}daftar nama.umur*`)
    }

    if (!isGroup) return reply(`🔒 Pendaftaran hanya bisa lewat *grup* yang ada botnya, bukan chat pribadi.\nMasuk ke grup bot, lalu ketik *${prefix}daftar nama.umur*`)

    if (['verif', 'verifikasi'].includes(command)) {
      if (!text) return reply(`Tulis kode dari gambar.\nContoh: *${prefix}verif K7Q2M*`)
      const r = REG.verify(jid, text); if (!r.ok) return reply(r.msg)
      return reply(`✅ Captcha benar, ${r.name}.\n\n📜 *ATURAN BOT*\n1. Dilarang spam, flood, atau menyalahgunakan perintah.\n2. Dilarang memakai bot untuk menipu / melecehkan orang.\n3. Owner berhak memblokir kapan saja tanpa pemberitahuan.\n\nJika setuju, ketik persis:\n*${prefix}setuju ${r.phrase}*`)
    }

    if (command === 'setuju') {
      const r = REG.agree(jid, text); if (!r.ok) return reply(r.msg)
      const pre = (global.prefixList || ['.'])[0]
      let sent = true
      try {
        await sock.sendMessage(m.chat, { mentions: [ownerNo + '@s.whatsapp.net'], text:
          `📥 *PENDAFTAR BARU* — @${ownerNo}\n━━━━━━━━━━━━━━━\nID     : *REG-${r.id}*\nNama   : ${r.name}\nUmur   : ${r.age}\nNomor  : wa.me/${REG.bare(jid)}\n━━━━━━━━━━━━━━━\n*Owner, ikuti perintah ini:*\n\n✅ Setujui\n${pre}acc REG-${r.id}\n\n❌ Tolak\n${pre}tolak REG-${r.id} alasan\n\n_Daftar antrean: ${pre}pendaftar_` })
      } catch (e) { sent = false; console.log('[register] gagal lapor owner:', e.message) }
      const link = `https://wa.me/${ownerNo}?text=${encodeURIComponent('Halo owner, saya mau menyelesaikan registrasi. ID: REG-' + r.id)}`
      return reply(`✅ Persetujuan diterima.\n\n*Langkah terakhir — lapor ke owner:*\nID kamu: *REG-${r.id}*\n${link}\n\n${sent ? 'Laporan sudah dikirim ke owner di grup ini. ' : '⚠️ Laporan otomatis gagal terkirim, jadi hubungi owner lewat link di atas. '}Kamu akan menerima kartu *berhasil register* di grup ini begitu owner mengesahkan (maks 24 jam).`)
    }

    const had = REG.getUser(jid)
    if (had) return reply(`Kamu sudah terdaftar sebagai *${had.name}* (${had.serial}).`)
    const lock = REG.lockLeft(jid); if (lock) return reply(`🔒 Pendaftaran dikunci. Coba lagi ${Math.ceil(lock / 60)} menit lagi.`)
    const f = REG.getFlow(jid)
    if (f && f.step === 'owner') return reply(`⏳ Pendaftaranmu sudah masuk antrean owner. ID: *REG-${f.id}*\nKetik *${prefix}cekreg* untuk melihat statusnya.`)
    if (!text) return reply(`📝 *DAFTAR*\nKamu harus mendaftar dulu untuk memakai bot.\n\nCaranya:\n1. *${prefix}daftar nama.umur*  (mis. ${prefix}daftar Budi.17)\n2. Jawab captcha: *${prefix}verif KODE*\n3. Setujui aturan: *${prefix}setuju kalimat*\n4. Lapor ke owner & tunggu disahkan`)
    const id = REG.parseIdentity(text); if (!id.ok) return reply(id.msg)
    const { code } = REG.start(jid, id.name, id.age, m.chat)
    const img = await REG.captchaImage(code)
    return sock.sendMessage(m.chat, { image: img, caption: `🔐 *CAPTCHA*\nHalo ${id.name}, ketik kode di gambar:\n*${prefix}verif KODE*\n\n⏱ Berlaku 3 menit · ${REG.MAX_TRY}x kesempatan` }, { quoted: m })
  },
}
