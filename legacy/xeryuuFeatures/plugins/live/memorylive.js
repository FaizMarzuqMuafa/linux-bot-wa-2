/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildMemoryHtml } = require('../../lib/cards/memory')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'memorylive',
  alias: ["memory","memorygame"],
  category: 'live',
  desc: "Game cocokkan kartu 3 level + rekor",
  run: async ({ sock, m, pushname }) => {
    const html = buildMemoryHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Memory Live', '🧠')
  },
}
