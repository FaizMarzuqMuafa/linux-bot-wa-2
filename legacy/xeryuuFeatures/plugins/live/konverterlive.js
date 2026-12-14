/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildKonverterHtml } = require('../../lib/cards/konverter')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'konverterlive',
  alias: ["konversi","satuan","unitlive"],
  category: 'live',
  desc: "Konverter satuan: panjang, berat, volume, suhu, dll",
  run: async ({ sock, m, pushname }) => {
    const html = buildKonverterHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Konverter Live', '🔁')
  },
}
