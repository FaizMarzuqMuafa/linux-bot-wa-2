/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const LN = require('../../lib/livenet')
const { buildMusikLiveHtml } = require('../../lib/cards/spotifylive')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'spotifylive',
  alias: ['musiklive', 'slive', 'dengerin'],
  category: 'live',
  desc: 'Cari & putar lagu Spotify + Dengerin Bareng langsung di dalam kartu WhatsApp',
  run: async ({ sock, m, reply, text, pushname }) => {
    LN.start()
    if (!LN.sp.aktif()) return reply('⚠️ Server Spotifylive belum siap. Tunggu beberapa detik lalu coba lagi.')
    const relayUrl = LN.spT.bacaRelayMusik()
    if (!relayUrl) return reply('⚠️ Tunnel Spotifylive belum terbentuk. Tunggu sebentar (cloudflared sedang menyala), lalu coba lagi.')
    const kode = String(text || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4)
    const kunci = LN.sp.buatKunci(m.sender, { bebas: false })
    const botName = (sock.user && sock.user.name) || 'Xeryuu'
    const html = buildMusikLiveHtml({ botName, playerName: pushname || m.sender.split('@')[0], relayUrl, kunci, kode })
    await sendHtmlCard(sock, m, html, `Spotifylive - ${botName}`, '🎧')
  },
}
