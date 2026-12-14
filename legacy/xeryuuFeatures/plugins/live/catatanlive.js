/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildCatatanHtml } = require('../../lib/cards/catatan')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'catatanlive',
  alias: ["catatan","todolive","notelive"],
  category: 'live',
  desc: "To-do list + catatan cepat",
  run: async ({ sock, m, pushname }) => {
    const html = buildCatatanHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Catatan & To-Do', '📝')
  },
}
