/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const IG = require('../../lib/igstalk')
const { buildIgstalkHtml } = require('../../lib/cards/igstalk')
const { sendHtmlCard } = require('../../lib/htmlcard')

const wib = () => new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date()) + ' WIB'

module.exports = {
  name: 'igstalk',
  alias: ['igstalklive', 'instalookup', 'igcek'],
  category: 'live',
  desc: 'Stalk profil Instagram: kartu live, analisis, isi bio, foto HD, banding 2 akun',
  run: async ({ sock, m, text, prefix, command, reply }) => {
    const usage = `𓂀 *IG STALK • XERYUU*\n\n${prefix}${command} <username>\n${prefix}${command} <akun1> <akun2>   (banding)\n${prefix}${command} foto <username>   (foto asli)\n\nContoh: ${prefix}${command} instagram`
    const tok = String(text || '').trim().split(/\s+/).filter(Boolean)
    if (!tok.length) return reply(usage)

    const mode = /^(foto|pp|avatar)$/i.test(tok[0]) ? 'foto' : 'kartu'
    if (mode === 'foto') tok.shift()
    const users = [...new Set(tok.filter(t => !/^(vs|banding|bandingkan|dan|&)$/i.test(t)).map(IG.cleanUser).filter(Boolean))].slice(0, mode === 'foto' ? 1 : 2)
    if (!users.length) return reply(`Username tidak valid.\n\n${usage}`)

    try { await sock.sendPresenceUpdate('composing', m.chat) } catch {}
    try {
      const profiles = []
      for (const u of users) profiles.push(await IG.lookup(u))
      const stale = profiles.find(p => p.cacheStale)
      if (stale) {
        const when = stale.cacheUpdatedAt ? new Date(stale.cacheUpdatedAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : 'waktu tidak diketahui'
        await reply(`⚠️ Provider Instagram sedang gagal. Menampilkan data cadangan terakhir dari ${when} WIB; data mungkin sudah berubah.`)
      }

      if (mode === 'foto') {
        const p = profiles[0]
        if (!p.avatarBuf) return reply(`Foto profil @${p.username} tidak bisa diambil (kosong atau diblokir Instagram).`)
        return sock.sendMessage(m.chat, { image: p.avatarBuf, caption: `𓂀 @${p.username}\n${p.fullName || ''}`.trim() }, { quoted: m })
      }

      const html = buildIgstalkHtml({ profiles: profiles.map(IG.forCard), waktu: wib() })
      await sendHtmlCard(sock, m, html, `IG Stalk @${users.join(' vs @')}`, '🔍')
    } catch (e) {
      return reply(`✕ Gagal mengambil data @${users.join(' / @')}\n${e.message}`)
    } finally {
      try { await sock.sendPresenceUpdate('paused', m.chat) } catch {}
    }
  },
}
