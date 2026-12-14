/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const ui = require('../../lib/menuui'), ST = require('../../lib/style')
module.exports = {
  name: 'link', alias: ['tautan'], category: 'main', cmds: [], desc: 'Buka satu tautan resmi lewat tombol',
  run: async ({ sock, m, reply, args, prefix }) => {
    const defs = ui.linkDefs(), key = (args[0] || '').toLowerCase(), d = defs.find(x => x.key === key || x.title.toLowerCase() === args.join(' ').toLowerCase())
    if (!d) return reply(`${ST.B('TAUTAN RESMI')}\n━━━━━━━━━━━━━━━━━━━━\n` + defs.map(x => `> ${x.g} *${prefix}link ${x.key}*\n> ┗ ${x.title}: ${x.copy || x.url}`).join('\n'))
    const body = `${d.g} ${ST.B(d.title)}\n━━━━━━━━━━━━━━━━━━━━\n${d.copy ? `Nomor: *${d.copy}*\nTekan tombol untuk menyalin.` : `${d.url}\n\nTekan tombol untuk membuka.`}`
    try { await ui.sendInteractive(sock, m, null, body, global.settingsDefault.botname, [ui.linkButton(d)]) } catch (e) { console.log('[link]', e.message); reply(body) }
  },
}
