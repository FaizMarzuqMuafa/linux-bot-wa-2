/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const CHI = require('../../lib/chinfo'), MP = require('../../lib/mediapick'), ST = require('../../lib/style')
const LINE = '━━━━━━━━━━━━━━━━━━━━'

module.exports = {
  name: 'swch', alias: ['statusch', 'swsaluran', 'upswch', 'postch'], category: 'saluran', cmds: ['swch'],
  desc: 'Posting teks / foto / video / audio ke saluran WhatsApp lewat link saluran',
  run: async ({ sock, m, reply, text, prefix, isCreator, isPremium }) => {
    if (!isCreator && !isPremium) return reply('Fitur ini khusus owner dan premium.')
    const ref = CHI.collect(m, text).find(r => r.code || r.jid)
    const media = MP.pick(m), caption = String(text || '').replace(CHI.CH_RE, ' ').replace(CHI.JID_RE, ' ').replace(/[ \t]+/g, ' ').trim()
    if (!ref || (!media && !caption)) return reply(`${ST.B('STATUS SALURAN')}\n${LINE}\nPosting ke saluran cukup dengan link salurannya.\n\n${prefix}swch <link saluran> <teks>  : posting teks\nKirim / reply foto, video, atau audio dengan ${prefix}swch <link saluran> [caption]  : posting media\n\nContoh:\n${prefix}swch https://whatsapp.com/channel/0029VaXXXXXXXXXXXX Halo semuanya\n\n_Akun bot harus admin / pemilik saluran itu._`)
    let c
    try { c = await CHI.fetch(sock, ref) } catch (e) { console.log('[swch]', e.message); return reply('Saluran tidak ditemukan. Cek lagi link salurannya.') }
    if (c.role && !['owner', 'admin'].includes(c.role)) return reply(`Akun bot bukan admin / pemilik saluran *${c.name}*, jadi tidak bisa posting di sana.`)
    try {
      let content
      if (media) {
        const buf = await MP.download(media)
        if (!buf || !buf.length) return reply('Gagal mengunduh media.')
        const mime = media.mimetype || (media.kind === 'image' ? 'image/jpeg' : media.kind === 'video' ? 'video/mp4' : 'audio/mpeg')
        content = media.kind === 'audio' ? { audio: buf, mimetype: mime, ptt: false } : { [media.kind]: buf, mimetype: mime, ...(caption ? { caption } : {}) }
      } else content = { text: caption }
      await sock.sendMessage(c.id, content)
      reply(`✅ Terposting ke saluran *${c.name}*.`)
    } catch (e) {
      console.log('[swch]', e.message)
      reply('Gagal posting ke saluran: ' + e.message + '\n_Pastikan akun bot admin / pemilik saluran itu._')
    }
  },
}
