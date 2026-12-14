/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildPaintHtml } = require('../../lib/cards/paint')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'paintlive',
  alias: ["paint","gambarlive","drawlive"],
  category: 'live',
  desc: "Papan gambar: pensil, hapus, isi warna, undo",
  run: async ({ sock, m, pushname }) => {
    const html = buildPaintHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Paint Live', '🎨')
  },
}
