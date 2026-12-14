/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const pl = require('../../lib/pluginloader'), cat = require('../../lib/catalog'), S = require('../../lib/settingsdb'), ui = require('../../lib/menuui'), R = require('../../lib/registry')
const ONE_MESSAGE_MAX = 500000

module.exports = {
  name: 'allmenu', alias: ['semuamenu', 'listcmd', 'fitur', 'listfitur', 'katalog'], category: 'main', cmds: [], desc: 'Daftar semua command, selalu dikirim sebagai 1 pesan (.allmenu detail = dengan penjelasan)',
  run: async ({ sock, m, reply, prefix, args, pushname, isCreator, isDev }) => {
    const viewer = { isOwner: isCreator, isDev }, v = ui.viewFor(viewer), bot = S.get('botname')
    const names = v.categories.map(c => c.id).join(', ')

    if ((args[0] || '').toLowerCase() === 'detail') {
      const pgs = cat.pages(prefix, pl.list(), bot, args[1] || 'semua', ONE_MESSAGE_MAX, viewer)
      if (!pgs) return reply(`Kategori tidak dikenal. Pilih: ${names}, atau semua.`)
      return sock.sendMessage(m.chat, { text: pgs.join('\n\n') }, { quoted: m })
    }

    if (args[0]) {
      const id = R.resolveCategory(args[0], v)
      if (!id) return reply(`Kategori tidak dikenal. Pilih: ${names}.`)
      const pgs = ui.flatCategoryPages(prefix, v.categories.find(c => c.id === id), ONE_MESSAGE_MAX)
      return sock.sendMessage(m.chat, { text: pgs.join('\n\n') }, { quoted: m })
    }

    let canvas = null
    try {
      const { cardFor, R: RPG } = require('../../lib/rpgctx'), ru = RPG.get(m.sender)
      const dateStr = new Date().toLocaleDateString('id-ID', { timeZone: S.get('timezone'), weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })
      canvas = await cardFor(sock, m.sender, ru, ru ? ru.name : pushname, `${bot} | ALL MENU`, dateStr)
    } catch (e) { console.log('[allmenu canvas]', e.message) }
    await ui.sendAllMenu(sock, m, { pages: ui.allPages(prefix, viewer, ONE_MESSAGE_MAX, { name: pushname }), canvas, footer: S.get('footer'), viewer })
  },
}
