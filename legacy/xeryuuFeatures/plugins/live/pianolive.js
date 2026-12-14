/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildPianoHtml } = require('../../lib/cards/piano')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'pianolive',
  alias: ["piano","keyboardlive"],
  category: 'live',
  desc: "Piano 2 oktaf: suara, rekam & putar, lagu demo",
  run: async ({ sock, m, pushname }) => {
    const html = buildPianoHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Piano Live', '🎹')
  },
}
