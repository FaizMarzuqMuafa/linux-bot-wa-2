/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const REG = require('../../lib/regdb'), card = require('../../lib/citycard')
const fmtDate = (ms) => new Date(ms).toLocaleDateString('id-ID', { timeZone: require('../../lib/settingsdb').get('timezone'), day: 'numeric', month: 'long', year: 'numeric' })

module.exports = {
  name: 'acc', alias: ['tolak', 'pendaftar', 'hapusreg', 'unreg', 'listuser'],
  category: 'owner', cmds: ['acc', 'tolak', 'pendaftar', 'hapusreg', 'listuser'],
  desc: 'Owner: sahkan / tolak pendaftar, lihat antrean & daftar user',
  owner: true, noLimit: true,
  run: async ({ sock, m, reply, args, text, command, prefix }) => {
    if (command === 'pendaftar') {
      const l = REG.pending(); if (!l.length) return reply('Antrean kosong.')
      return reply(`📥 *ANTREAN (${l.length})*\n\n` + l.map(p => `• *REG-${p.id}* — ${p.name} (${p.age}) wa.me/${REG.bare(p.jid)}\n  ${prefix}acc REG-${p.id}`).join('\n'))
    }
    if (command === 'listuser') {
      const u = Object.values(REG.allUsers()); if (!u.length) return reply('Belum ada user terdaftar.')
      return reply(`👥 *USER TERDAFTAR (${u.length})*\n\n` + u.slice(-40).map((x, i) => `${i + 1}. ${x.name} (${x.age}) — ${x.number} — ${x.serial}`).join('\n'))
    }
    if (['hapusreg', 'unreg'].includes(command)) {
      const n = String(args[0] || '').replace(/[^0-9]/g, ''); if (n.length < 8) return reply(`Contoh: ${prefix}hapusreg 628xxxx`)
      return reply(REG.delUser(n + '@s.whatsapp.net') ? '✅ Registrasi dihapus, user harus daftar ulang.' : 'Nomor itu tidak terdaftar.')
    }

    const id = args[0]; if (!id) return reply(`Contoh: ${prefix}${command} REG-K7Q2M\nLihat antrean: ${prefix}pendaftar`)
    if (command === 'tolak') {
      const p = REG.reject(id); if (!p) return reply('ID tidak ditemukan / sudah kedaluwarsa.')
      const why = args.slice(1).join(' ')
      await sock.sendMessage(p.chat, { mentions: [p.jid], text: `❌ Pendaftaranmu *ditolak* oleh owner.${why ? '\nAlasan: ' + why : ''}\nKamu boleh mendaftar ulang dengan *${prefix}daftar nama.umur*.` }).catch(() => {})
      return reply(`✅ REG-${p.id} (${p.name}) ditolak.`)
    }

    const r = REG.approve(id); if (!r) return reply('ID tidak ditemukan / sudah kedaluwarsa. Cek: ' + prefix + 'pendaftar')
    const { user } = r
    try {
      const img = await card.render({ kind: 'register', name: user.name, avatar: await card.getAvatar(sock, r.jid),
        line1: 'Berhasil register — selamat bergabung!', line2: `No. Seri: ${user.serial}`, line3: `${user.age} tahun · ${fmtDate(user.at)}` })
      await sock.sendMessage(r.chat, { mentions: [r.jid], image: img, caption: `🎉 *BERHASIL REGISTER*\n\nNama : ${user.name}\nUmur : ${user.age}\nSeri : ${user.serial}\n\n📊 Limit harian: *${require('../../lib/limitdb').max('free') || '∞'} perintah* (Free) • Premium ${require('../../lib/limitdb').max('premium') || '∞'}\nCek statusmu: *${prefix}profile*\n\nSekarang kamu bisa memakai bot. Ketik *${prefix}menu*.` })
    } catch (e) {
      console.log('[register card]', e.message)
      await sock.sendMessage(r.chat, { mentions: [r.jid], text: `🎉 *BERHASIL REGISTER*\nNama: ${user.name}\nSeri: ${user.serial}\nKetik *${prefix}menu*.` }).catch(() => {})
    }
    return reply(`✅ Selesai. ${user.name} (wa.me/${user.number}) sudah terdaftar dan kartunya terkirim.`)
  },
}
