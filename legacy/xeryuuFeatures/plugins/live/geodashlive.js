/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildGeoDashHtml } = require('../../lib/cards/geodash')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'geodashlive',
  alias: ["geodash","gdlive","dashlive","gd"],
  category: 'live',
  desc: "Geo Dash v2: portal pesawat/bola/UFO/wave, 3 level + musik",
  run: async ({ sock, m, pushname }) => {
    const html = buildGeoDashHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Geo Dash Live', '🟩')
  },
}
