/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { tag } = require('../../lib/grouputil')

module.exports = {
  name: 'tagall', alias: ['everyone', 'semua', 'tagadmin', 'hidetag', 'h', 'totag'],
  category: 'group', cmds: ['tagall', 'tagadmin', 'hidetag'],
  desc: 'Tag semua anggota / admin, atau hidetag (tag tanpa terlihat)',
  group: true,
  run: async ({ sock, m, reply, text, command, groupMetadata, pushname, isOwner, isAdmins }) => {
    const parts = groupMetadata.participants
    const quotedText = (m.quoted && (m.quoted.text || m.quoted.caption)) || ''
    const hideTagCommand = ['hidetag', 'h', 'totag'].includes(String(command || '').toLowerCase())
    if (hideTagCommand && !isOwner) return reply('⛔ Fitur hidetag hanya dapat dijalankan oleh owner bot.')
    if (!hideTagCommand && !isAdmins) return reply('⛔ Perintah tagall hanya dapat dijalankan oleh admin grup atau owner yang juga memiliki akses admin grup.')
    if (hideTagCommand) {
      const msg = text || quotedText
      if (!msg) return reply('Tulis pesannya atau reply pesan.\nContoh: .hidetag Rapat jam 8 ya')
      return sock.sendMessage(m.chat, { text: msg, mentions: parts.map(p => p.id) })
    }
    const adminOnly = command === 'tagadmin'
    const list = parts.filter(p => !adminOnly || p.admin).map(p => p.id)
    const head = `${adminOnly ? '👑 *TAG ADMIN*' : '📢 *TAG SEMUA*'}  (${list.length})\n👤 Oleh: ${pushname}\n💬 ${text || quotedText || 'Tidak ada pesan'}\n\n`
    await sock.sendMessage(m.chat, { text: head + list.map(j => '• ' + tag(j)).join('\n'), mentions: list }, { quoted: m })
  },
}
