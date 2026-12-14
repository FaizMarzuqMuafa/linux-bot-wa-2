/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const { B } = require('../../lib/style')
module.exports = {
  name: 'tqto', alias: ['credits', 'kredit', 'thanksto'], category: 'main', desc: 'Daftar terima kasih (diisi sendiri oleh owner)',
  run: async ({ reply, isCreator }) => {
    const list = Array.isArray(global.tqto) ? global.tqto.filter(x => String(x || '').trim()) : []
    const head = `${global.settingsDefault.botname}\n${B('THANKS TO')}\n━━━━━━━━━━━━━━━━━━━━`
    if (!list.length) return reply(`${head}\n> Daftar ini masih kosong.${isCreator ? '\n> Isi di config.js → global.tqto' : ''}`)
    reply(`${head}\n` + list.map(x => `> 𓏏 ${x}`).join('\n'))
  },
}
