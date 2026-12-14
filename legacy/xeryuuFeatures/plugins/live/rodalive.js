/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildRodaHtml } = require('../../lib/cards/roda')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'rodalive',
  alias: ["roda","spinwheel","wheel","putarroda"],
  category: 'live',
  desc: "Roda putar pilihan sendiri: makan apa, truth or dare, undian",
  run: async ({ sock, m, pushname }) => {
    const html = buildRodaHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Roda Putar Live', '🎡')
  },
}
