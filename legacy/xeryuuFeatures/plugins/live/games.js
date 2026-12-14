/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildArcadeHtml } = require('../../lib/cards/arcade')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'games',
  alias: ['arcade', 'permainan', 'gamemenu'],
  category: 'live',
  desc: 'Arcade mini: Dino Runner, Tic Tac Toe, Doom, Flappy, Slot dalam satu kartu',
  run: async ({ sock, m, pushname }) => {
    const html = buildArcadeHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Xeryuu Arcade', '🎮')
  },
}
