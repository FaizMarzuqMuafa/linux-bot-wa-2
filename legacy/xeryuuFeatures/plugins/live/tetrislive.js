/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildTetrisHtml } = require('../../lib/cards/tetris')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'tetrislive',
  alias: ["tetris","blocklive"],
  category: 'live',
  desc: "Tetris: tombol kontrol layar, ghost piece, level naik, skor terbaik tersimpan",
  run: async ({ sock, m, pushname }) => {
    const html = buildTetrisHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Tetris Live', '🧱')
  },
}
