/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildKalkulatorHtml } = require('../../lib/cards/kalkulator')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'calclive',
  alias: ["kalkulatorpro","scicalc","calccard"],
  category: 'live',
  desc: "Kalkulator dasar & sains, hasil langsung, memori, riwayat",
  run: async ({ sock, m, pushname }) => {
    const html = buildKalkulatorHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Kalkulator Live', '🧮')
  },
}
