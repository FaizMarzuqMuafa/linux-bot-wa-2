/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildToolsHtml } = require('../../lib/cards/tools')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'toolslive',
  alias: ["timerlive","hitunglive"],
  category: 'live',
  desc: "Timer, stopwatch, harga jual, diskon",
  run: async ({ sock, m, pushname }) => {
    const html = buildToolsHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Tools Live', '🧰')
  },
}
