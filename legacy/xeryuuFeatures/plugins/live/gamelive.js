/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildGameHtml } = require('../../lib/cards/game')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'gamelive',
  alias: ["game2048","snakelive","xolive","minigame"],
  category: 'live',
  desc: "2048, Snake, XO lawan bot, Tebak Angka",
  run: async ({ sock, m, pushname }) => {
    const html = buildGameHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Game Live', '🎮')
  },
}
