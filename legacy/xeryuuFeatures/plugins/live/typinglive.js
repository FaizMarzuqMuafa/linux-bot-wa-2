/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildTypingHtml } = require('../../lib/cards/typing')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'typinglive',
  alias: ["typing","ngetik","typingtest"],
  category: 'live',
  desc: "Tes kecepatan mengetik (WPM & akurasi), mode 30/60 detik",
  run: async ({ sock, m, pushname }) => {
    const html = buildTypingHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Typing Test Live', '⌨️')
  },
}
