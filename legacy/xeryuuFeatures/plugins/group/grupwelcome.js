/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { B } = require('../../lib/style')

// Pengaturan disimpan di global.db.groups[chat] (welcome, welcomeText, goodbye, goodbyeText),
// karena itulah yang dibaca bot saat ada anggota masuk/keluar (index.js, group-participants.update).
const BAWAAN = {
  welcome: '👋 Selamat datang @user di @group!\n\n📖 Deskripsi grup:\n@rules',
  goodbye: '👋 Selamat tinggal @user dari @group.\n\nSemoga kita bisa bertemu lagi!'
}

function dataGrup(chat) {
  if (!global.db || typeof global.db !== 'object') global.db = {}
  if (!global.db.groups || typeof global.db.groups !== 'object') global.db.groups = {}
  const g = global.db.groups[chat]
  if (!g || typeof g !== 'object' || Array.isArray(g)) global.db.groups[chat] = {}
  return global.db.groups[chat]
}

// Satu kali ganti, sama seperti yang dipakai saat pesan sungguhan dikirim.
function isiVariabel(teks, nilai) {
  return String(teks).replace(
    /\{(user|count|rules|desc|group)\}|@(user|count|rules|desc|group)\b/gi,
    (_, a, b) => nilai[String(a || b).toLowerCase()]
  )
}

module.exports = {
  name: 'setwelcome', alias: ['welcome', 'goodbye', 'setgoodbye', 'resetwelcome', 'resetgoodbye', 'cekwelcome'],
  category: 'group', group: true, noLimit: true, admin: true,
  cmds: ['welcome', 'goodbye', 'setwelcome', 'setgoodbye', 'resetwelcome', 'resetgoodbye', 'cekwelcome'],
  desc: 'Atur welcome / goodbye khusus grup ini: on/off dan teks sendiri',
  run: async ({ m, sock, reply, text, args, command, prefix }) => {
    const g = dataGrup(m.chat), kind = /goodbye/.test(command) ? 'goodbye' : 'welcome'
    const label = kind === 'welcome' ? 'Welcome' : 'Goodbye', key = kind + 'Text'

    if (command === 'welcome' || command === 'goodbye') {
      const v = (args[0] || '').toLowerCase()
      if (['reset', 'ikut', 'default'].includes(v)) { g[key] = BAWAAN[kind]; return reply(`Teks ${label.toLowerCase()} grup ini dikembalikan ke bawaan bot.`) }
      if (!['on', 'off'].includes(v)) return reply(`${label} grup ini: *${g[kind] === true ? 'aktif' : 'mati'}*\nUbah: ${prefix}${command} on | off | reset`)
      g[kind] = v === 'on'
      return reply(`${label} grup ini *${g[kind] ? 'dihidupkan' : 'dimatikan'}*.`)
    }

    if (command === 'setwelcome' || command === 'setgoodbye') {
      const t = String(text || '').trim()
      if (!t) return reply(
        `Tulis teksnya.\n\nVariabel:\n` +
        `• @user → tag anggota yang baru bergabung\n` +
        `• @count → jumlah anggota\n` +
        `• @rules → deskripsi grup\n` +
        `• @group → nama grup\n\n` +
        `Contoh:\n${prefix}${command} Halo @user, selamat datang di @group! Kamu member ke-@count.\nBaca rules dulu ya:\n@rules`
      )
      if (t.length > 600) return reply('Teks terlalu panjang (maksimal 600 karakter).')
      const isi = t.replace(/\\n/g, '\n')
      g[key] = isi
      g[kind] = true
      const contoh = isiVariabel(isi, { user: '@anggota', count: '123', rules: '(isi deskripsi grup)', desc: '(isi deskripsi grup)', group: '(nama grup)' })
      const hasil = await reply(`Teks ${label.toLowerCase()} grup ini disimpan dan *diaktifkan*.\n\nContoh tampilan:\n${contoh}`)
      // Kartu contoh (gaya kartu ping) memakai foto profil orang yang mengetik perintah.
      if (typeof globalThis.sendMemberCardPreview === 'function') {
        await globalThis.sendMemberCardPreview({ conn: sock, m, kind: kind === 'welcome' ? 'welcome' : 'left', caption: contoh })
      }
      return hasil
    }

    if (command === 'resetwelcome' || command === 'resetgoodbye') {
      g[key] = BAWAAN[kind]
      return reply(`Teks ${label.toLowerCase()} dikembalikan ke bawaan bot.`)
    }

    const st = (k) => g[k] === true ? 'aktif' : 'mati'
    return reply(`${B('WELCOME & GOODBYE GRUP')}\n━━━━━━━━━━━━━━━━━━━━\nWelcome : ${st('welcome')}\n${g.welcomeText || BAWAAN.welcome}\n\nGoodbye : ${st('goodbye')}\n${g.goodbyeText || BAWAAN.goodbye}`)
  },
}
