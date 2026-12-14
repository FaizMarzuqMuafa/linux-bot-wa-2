/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { tag } = require('../../lib/grouputil')

function checkPermission({ isGroup, isAdmins, isBotAdmins, isCreator, quotedIsMine }) {
  if (quotedIsMine) return { ok: true }
  if (!isGroup) return { ok: false, reason: 'Di chat pribadi, hanya pesan milik akun ini sendiri yang bisa dihapus (batasan resmi WhatsApp).' }
  if (!isBotAdmins) return { ok: false, reason: 'Bot harus jadi admin grup untuk menghapus pesan member lain.' }
  if (!isAdmins && !isCreator) return { ok: false, reason: 'Hanya admin grup atau owner bot yang boleh menghapus pesan member lain.' }
  return { ok: true }
}

function validateTarget(m) {
  if (!m.quoted || !m.quoted.key) return { ok: false, reason: 'Tidak ada pesan target. Reply pesan yang ingin dikelola, lalu ketik perintah ini lagi.' }
  if (!m.quoted.key.id) return { ok: false, reason: 'Pesan target tidak valid (tidak punya ID pesan).' }
  return { ok: true }
}

module.exports = {
  name: 'dmsg',
  alias: ['dmsgdel', 'dmsgcheck'],
  category: 'group',
  desc: 'DMSG Message Manager: validasi target, cek izin, hapus pesan yang di-reply, dan laporan status',
  group: false,
  run: async (ctx) => {
    const { sock, m, reply, command, args, isGroup, isAdmins, isBotAdmins, isCreator, groupMetadata } = ctx
    const checkOnly = command === 'dmsgcheck' || (args[0] || '').toLowerCase() === 'check'

    const tv = validateTarget(m)
    if (!tv.ok) return reply(`✕ *DMSG — Validasi gagal*\n${tv.reason}`)

    const quotedIsMine = !!m.quoted.key.fromMe
    const perm = checkPermission({ isGroup, isAdmins, isBotAdmins, isCreator, quotedIsMine })

    if (checkOnly) {
      const who = quotedIsMine ? 'pesan bot/pengirim command ini sendiri' : `pesan dari ${tag(m.quoted.sender || m.quoted.key.participant || '')}`
      return sock.sendMessage(m.chat, {
        text: [
          '𓂓 *DMSG — Mode Periksa (tidak menghapus apa pun)*',
          `┃ Target   : ${who}`,
          `┃ Terdeteksi di : ${isGroup ? (groupMetadata ? groupMetadata.subject : 'grup') : 'chat pribadi'}`,
          `┃ Izin hapus    : ${perm.ok ? '✅ Diizinkan' : '✕ Ditolak — ' + perm.reason}`,
          '',
          perm.ok ? 'Ketik *.dmsg* (tanpa "check") untuk benar-benar menghapus pesan ini.' : 'Tidak bisa lanjut menghapus sampai syarat di atas terpenuhi.',
        ].join('\n'),
        mentions: m.quoted.sender ? [m.quoted.sender] : [],
      }, { quoted: m })
    }

    if (!perm.ok) return reply(`✕ *DMSG — Izin ditolak*\n${perm.reason}`)

    try {
      await sock.sendMessage(m.chat, { delete: m.quoted.key })
      return reply([
        '✅ *DMSG — Berhasil*',
        'Pesan target sudah diminta dihapus lewat protokol resmi WhatsApp (revoke-for-everyone).',
        'Catatan: penerima lain tetap melihat tanda "Pesan ini telah dihapus" — ini bukan penghapusan tanpa jejak.',
      ].join('\n'))
    } catch (e) {
      return reply(`✕ *DMSG — Gagal*\nWhatsApp menolak permintaan hapus (${e.message || 'kesalahan tidak diketahui'}). Pesan mungkin sudah terlalu lama atau bukan wewenang akun ini.`)
    }
  },
}
