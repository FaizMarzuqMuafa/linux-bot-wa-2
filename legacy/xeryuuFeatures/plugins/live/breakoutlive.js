/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildBreakoutHtml } = require('../../lib/cards/breakout')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'breakoutlive',
  alias: ["breakout","pecahbata"],
  category: 'live',
  desc: "Breakout: pecahkan bata, 3 nyawa, level makin sulit",
  run: async ({ sock, m, pushname }) => {
    const html = buildBreakoutHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Breakout Live', '🧱')
  },
}
