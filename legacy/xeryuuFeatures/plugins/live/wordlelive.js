/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildWordleHtml } = require('../../lib/cards/wordle')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'wordlelive',
  alias: ["wordle","tebakkata","katalive"],
  category: 'live',
  desc: "Tebak kata 5 huruf bahasa Indonesia, kata harian & acak",
  run: async ({ sock, m, pushname }) => {
    const html = buildWordleHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Tebak Kata Live', '🔤')
  },
}
