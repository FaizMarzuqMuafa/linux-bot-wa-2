const zt = require('../../lib/zt')

module.exports = {
  name: 'stalkgc',
  command: ['stalkgc', 'stalkgroup'],
  category: 'tools',
  emoji: '👥',
  desc: 'Lihat info grup WhatsApp dari link undangannya',
  usage: '<link grup>',
  run: async ({ sock, msg, from, args, prefix, reply }) => {
    const code = (zt.input(msg, args).match(/chat\.whatsapp\.com\/([0-9A-Za-z]{20,24})/i) || [])[1]
    if (!code) return reply(`Masukkan link grup WhatsApp.\nContoh: ${prefix}stalkgc https://chat.whatsapp.com/xxxx`)
    await reply('⏳ Membaca info grup...')
    try {
      const r = await sock.groupGetInviteInfo(code)
      // Owner bisa berupa LID (angka acak, bukan nomor telepon). Petakan ke nomor asli; kalau tidak bisa, jangan tampilkan angkanya.
      let ownerJid = String(r.ownerPn || r.owner_pn || r.owner || '')
      if (/@lid$/i.test(ownerJid)) {
        try {
          const { resolveToPhoneJid } = await import('../../../../library/mentionResolver.js')
          const resolved = await resolveToPhoneJid(sock, '', ownerJid)
          ownerJid = resolved.pn || ''
        } catch { ownerJid = '' }
      }
      const owner = ownerJid ? `@${ownerJid.split('@')[0].split(':')[0]}` : 'Disembunyikan'
      const made = r.creation ? new Date(r.creation * 1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'
      await zt.profileCard(sock, from, msg, {
        icon: '👥', eyebrow: 'Info Grup', name: r.subject, sub: `${zt.n(r.size)} anggota`, text: r.desc || '',
        rows: [['Pembuat', owner], ['Dibuat', made], ['Anggota', zt.n(r.size)], ['ID', r.id], ['Link', `https://chat.whatsapp.com/${code}`]],
        copy: [{ label: 'Salin link', value: `https://chat.whatsapp.com/${code}` }]
      })
    } catch (err) {
      console.log('[STALKGC]', err.message)
      await reply('❌ Gagal membaca grup. Link mungkin sudah kedaluwarsa, di-reset, atau dibatalkan admin.')
    }
  }
}
