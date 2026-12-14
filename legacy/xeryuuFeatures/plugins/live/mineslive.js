/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildMinesHtml } = require('../../lib/cards/mines')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'mineslive',
  alias: ["minesweeper","ranjau"],
  category: 'live',
  desc: "Minesweeper 3 level, mode bendera, timer & rekor",
  run: async ({ sock, m, pushname }) => {
    const html = buildMinesHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Minesweeper Live', '💣')
  },
}
