/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildDinoHtml } = require('../../lib/cards/dino')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'dinolive',
  alias: ["dino","dinorun","trex"],
  category: 'live',
  desc: "Dino Run: lompati kaktus dan burung, makin lama makin cepat",
  run: async ({ sock, m, pushname }) => {
    const html = buildDinoHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Dino Run Live', '🦖')
  },
}
