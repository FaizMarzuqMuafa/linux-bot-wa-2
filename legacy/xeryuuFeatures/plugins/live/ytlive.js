/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const LN = require('../../lib/livenet')
const { buildYtLiveHtml } = require('../../lib/cards/ytlive')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'ytlive',
  alias: ['yt', 'youtubelive'],
  category: 'live',
  desc: 'Cari & putar video YouTube langsung di dalam kartu WhatsApp',
  run: async ({ sock, m, reply, pushname }) => {
    LN.start()
    if (!LN.yt.aktif()) return reply('⚠️ Server Ytlive belum siap. Tunggu beberapa detik lalu coba lagi.')
    const relayUrl = LN.ytT.bacaRelayYt()
    if (!relayUrl) return reply('⚠️ Tunnel Ytlive belum terbentuk. Tunggu sebentar (cloudflared sedang menyala), lalu coba lagi.')
    const kunci = LN.yt.buatKunci(m.sender, { bebas: false })
    const html = buildYtLiveHtml({ botName: (sock.user && sock.user.name) || 'Xeryuu', playerName: pushname || m.sender.split('@')[0], relayUrl, kunci })
    await sendHtmlCard(sock, m, html, 'Ytlive', '▶️')
  },
}
