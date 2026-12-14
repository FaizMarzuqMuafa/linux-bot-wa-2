/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { VARIANTS } = require('../../lib/bratlib')
const fs = require('fs')

module.exports = {
  name: 'brat', alias: ['bratmenu'], category: 'sticker',
  desc: 'Menu varian stiker brat',
  run: async ({ sock, m, text, prefix, reply }) => {
    const t = (text || (m.quoted && m.quoted.text) || '').trim()
    const rows = VARIANTS.map(([title, d, cmd]) => ({ title, description: `${d} • ${prefix}${cmd} <teks>`, id: `${prefix}${cmd} ${t}`.trim() }))
    const body = '🌿 *BRAT*\n\n> Pilih varian brat lewat tombol di bawah.' + (t ? `\n> Teks: _${t.slice(0, 80)}_` : `\n> Tambahkan teksnya: ${prefix}brat Hai semua`)
    try {
      const { sendInteractive } = require('../../lib/menuui')
      let image = null; try { image = fs.readFileSync(require('path').join(__dirname, '..', '..', 'lib', 'media', 'thumb.jpg')) } catch {}
      const btns = [{ name: 'single_select', buttonParamsJson: JSON.stringify({ title: '🌾 Pilih Varian Brat', sections: [{ title: 'Varian Brat', rows }] }) }]
      await sendInteractive(sock, m, image ? { image } : null, body, 'Pilih varian brat favoritmu', btns)
    } catch (e) {
      console.log('[brat menu]', e.message)
      reply(body + '\n\n' + VARIANTS.map(([title, d, cmd]) => `• *${prefix}${cmd}* — ${title}`).join('\n'))
    }
  },
}
