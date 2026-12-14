/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const LN = require('../../lib/livenet')
const { buildPinLiveHtml } = require('../../lib/cards/pinlive')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'pinlive',
  alias: ['pin', 'pinterest', 'pintrst'],
  category: 'live',
  desc: 'Cari & lihat gambar/video Pinterest langsung di dalam kartu WhatsApp',
  run: async ({ sock, m, reply, pushname }) => {
    LN.start()
    if (!LN.pin.aktif()) return reply('⚠️ Server Pinlive belum siap. Tunggu beberapa detik lalu coba lagi.')
    const relayUrl = LN.pinT.bacaRelayPin()
    if (!relayUrl) return reply('⚠️ Tunnel Pinlive belum terbentuk. Tunggu sebentar (cloudflared sedang menyala), lalu coba lagi.')
    const kunci = LN.pin.buatKunci(m.sender, { bebas: false })
    const botName = (sock.user && sock.user.name) || 'Xeryuu'
    const html = buildPinLiveHtml({ botName, playerName: pushname || m.sender.split('@')[0], relayUrl, kunci })
    await sendHtmlCard(sock, m, html, `Pinlive - ${botName}`, '📌')
  },
}
