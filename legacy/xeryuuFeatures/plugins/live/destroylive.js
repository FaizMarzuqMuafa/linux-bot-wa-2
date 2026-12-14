/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { buildDestroyHtml } = require('../../lib/cards/destroy')
const { sendHtmlCard } = require('../../lib/htmlcard')
const ui = require('../../lib/menuui')

const URL_GAME = 'https://destroy.spritefusion.com/'

module.exports = {
  name: 'destroylive',
  alias: ['destroy', 'destroyweb', 'hancurkanweb', 'destroyanywebsite'],
  category: 'live',
  desc: 'Destroy Any Website: demo hancurkan situs pixel di chat (pistol, shotgun, granat) + tombol buka game aslinya',
  run: async ({ sock, m, pushname, reply }) => {
    const html = buildDestroyHtml({ playerName: pushname || String(m.sender).split('@')[0], url: URL_GAME })
    const ok = await sendHtmlCard(sock, m, html, 'Destroy Any Website', '💥', { quoted: m })
    const btns = [
      { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '▶ Mainkan Game Asli', url: URL_GAME, merchant_url: URL_GAME }) },
      { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: 'Salin Tautan', id: 'copy_destroy', copy_code: URL_GAME }) },
    ]
    const body = '*DESTROY ANY WEBSITE*\nKetik alamat web apa saja, lalu semua teks, gambar, dan kotaknya jadi level pixel yang bisa kamu hancurkan. Main solo, quick match, atau bareng teman lewat room. Ada kontrol sentuh untuk HP.'
    try { await ui.sendInteractive(sock, m, null, body, 'Game oleh Sprite Fusion', btns) }
    catch (e) { if (ok !== false) await reply(`${body}\n\n${URL_GAME}`) }
  },
}
