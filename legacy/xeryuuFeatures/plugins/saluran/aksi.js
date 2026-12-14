/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const CHI = require('../../lib/chinfo'), ST = require('../../lib/style')
const LINE = '━━━━━━━━━━━━━━━━━━━━'
const DEF_REACT = ['👍', '❤️', '😂', '🔥', '🙏', '😮']
const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu

module.exports = {
  name: 'followch', alias: ['unfollowch', 'ikutch', 'ikutsaluran', 'keluarch', 'reactch', 'reaksich', 'reactsaluran'],
  category: 'saluran', cmds: ['followch', 'unfollowch', 'reactch'], noLimit: true,
  desc: 'Ikuti / berhenti ikuti saluran dan beri reaksi ke postingan saluran (owner & premium)',
  run: async ({ sock, m, reply, text, prefix, command, isCreator, isPremium }) => {
    if (!isCreator && !isPremium) return reply('Fitur ini khusus owner dan premium.')
    const kind = ['unfollowch', 'keluarch'].includes(command) ? 'unfollow' : ['reactch', 'reaksich', 'reactsaluran'].includes(command) ? 'react' : 'follow'

    if (kind === 'react') {
      const ref = CHI.collect(m, text).find(r => r.post)
      if (!ref) return reply(`${ST.B('REAKSI SALURAN')}\n${LINE}\n${prefix}reactch <link postingan> [emoji]\n\nContoh:\n${prefix}reactch https://whatsapp.com/channel/0029VaXXXXXXXXXXXX/123 🔥\n\n_Link postingan berakhiran angka. Tanpa emoji, bot memilih satu secara acak. Kalau emoji lebih dari satu, dipilih acak salah satunya._`)
      const emojis = String(text || '').replace(CHI.CH_RE, ' ').match(EMOJI) || []
      const pool = emojis.length ? emojis : DEF_REACT, pick = pool[Math.floor(Math.random() * pool.length)]
      try {
        const c = await CHI.fetch(sock, ref)
        await sock.newsletterReactMessage(c.id, String(ref.post), pick)
        return reply(`Reaksi ${pick} terkirim ke postingan #${ref.post} di saluran *${c.name}*.`)
      } catch (e) { console.log('[reactch]', e.message); return reply('Gagal memberi reaksi: ' + e.message + '\n_Pastikan link postingannya benar, dan akun bot sudah mengikuti saluran itu bila perlu._') }
    }

    const ref = CHI.collect(m, text)[0]
    if (!ref) return reply(`${ST.B(kind === 'follow' ? 'IKUTI SALURAN' : 'BERHENTI IKUTI SALURAN')}\n${LINE}\n${prefix}${kind === 'follow' ? 'followch' : 'unfollowch'} <link saluran>`)
    if (kind === 'unfollow' && require('../../lib/core/lock').isLockedChannel(ref)) return reply('Channel resmi Xeryuu dikunci dan tidak bisa di-unfollow.')
    try {
      const c = await CHI.fetch(sock, ref)
      if (kind === 'unfollow' && require('../../lib/core/lock').isLockedChannel(c)) return reply('Channel resmi Xeryuu dikunci dan tidak bisa di-unfollow.')
      if (kind === 'follow') await sock.newsletterFollow(c.id)
      else await sock.newsletterUnfollow(c.id)
      return reply(kind === 'follow' ? `Akun bot sekarang mengikuti saluran *${c.name}*.\nID: \`\`\`${c.id}\`\`\`` : `Akun bot berhenti mengikuti saluran *${c.name}*.`)
    } catch (e) { console.log('[followch]', e.message); return reply('Gagal: ' + e.message) }
  },
}
