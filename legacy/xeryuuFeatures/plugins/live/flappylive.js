/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildFlappyHtml } = require('../../lib/cards/flappy')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'flappylive',
  alias: ["flappy","flappybird"],
  category: 'live',
  desc: "Flappy Bird: tap untuk lompat, skor terbaik tersimpan",
  run: async ({ sock, m, pushname }) => {
    const html = buildFlappyHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Flappy Live', '🐤')
  },
}
