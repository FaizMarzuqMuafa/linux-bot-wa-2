/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildXeryuuRpgHtml } = require('../../lib/cards/xeryuurpg')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'rpglive',
  alias: ['isekailive', 'xeryuurpg', 'animerpg', 'xeryuulive'],
  category: 'live',
  desc: 'RPG isekai ala anime: tombol arah, kota, guild, toko, penginapan, hutan, gua, dan bos Naga Api (progres tersimpan)',
  run: async ({ sock, m, pushname }) => {
    const html = buildXeryuuRpgHtml({ playerName: pushname || String(m.sender).split('@')[0] })
    await sendHtmlCard(sock, m, html, 'Xeryuu Isekai Live', '⚔️')
  },
}
