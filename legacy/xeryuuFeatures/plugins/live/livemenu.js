/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const pl = require('../../lib/pluginloader'), { B } = require('../../lib/style')

module.exports = {
  name: 'livemenu',
  alias: ['menulive', 'cardmenu', 'htmlmenu'],
  category: 'live',
  desc: 'Daftar semua kartu HTML live',
  run: async ({ reply, prefix }) => {
    const items = (pl.byCategory().live || []).filter(p => p.name !== 'livemenu')
    const rows = items.map((p, i) => `𓏏 *${prefix}${p.name}*\n    ${p.desc}`).join('\n')
    reply(`${global.settingsDefault.botname}\n${B('LIVE CARD')}\n━━━━━━━━━━━━━━━━━━━━\n\n${rows}\n\n_Total ${items.length} kartu, jalan langsung di dalam chat._`)
  },
}
