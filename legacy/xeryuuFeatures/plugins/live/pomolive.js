/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildPomoHtml } = require('../../lib/cards/pomo')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'pomolive',
  alias: ['pomodorolive', 'timerfokus', 'fokuslive'],
  category: 'live',
  desc: 'Pomodoro: timer fokus & istirahat dengan cincin progres dan hitungan sesi',
  run: async ({ sock, m, pushname }) => {
    const html = buildPomoHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Pomodoro Live', '🍅')
  },
}
