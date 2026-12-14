/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildGeneratorHtml } = require('../../lib/cards/generator')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'generatorlive',
  alias: ["generator","passgen","paletlive","dadu"],
  category: 'live',
  desc: "Generator password, palet warna, lempar dadu & koin",
  run: async ({ sock, m, pushname }) => {
    const html = buildGeneratorHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Generator Live', '🎲')
  },
}
