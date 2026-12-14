/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const S = require('../../lib/settingsdb'), { B } = require('../../lib/style')

const GROUPS = {
  'BOT': ['botname', 'footer', 'language', 'timezone'],
  'MODE & AKSES': ['mode', 'maintenance', 'onlygroup', 'onlyprivate', 'noprefix', 'cooldown'],
  'OTOMATIS': ['autoread', 'autotyping', 'autorecording', 'alwaysonline', 'autoreadsw', 'autobio', 'anticall'],
  'GRUP': ['welcome', 'goodbye', 'adminnotif', 'antilink', 'antitoxic'],
  'REGISTER': ['wajibdaftar'],
  'PENJAGA PESAN': ['antidelete', 'antiviewonce'],
  'MENU & TAMPILAN': ['menustyle', 'menusingle', 'menuaudio', 'menucarousel', 'menuuptime', 'menuinfo', 'menucity', 'gaya'],
  'PENYEDIA GAMBAR (key: .apikey)': ['imgprovider', 'figprovider'],
  'STICKER': ['packname', 'author'],
}
const show = (v) => v === true ? '𓋹 ON' : v === false ? '✕ OFF' : `\`${v}\``

module.exports = {
  name: 'setting',
  menu: ['setting', 'set', 'resetsetting'],
  alias: ['settings', 'pengaturan', 'set', 'resetsetting'],
  category: 'owner',
  desc: 'Lihat / ubah pengaturan bot (.set key nilai)',
  owner: true,
  run: async ({ reply, args, command, prefix }) => {
    if (command === 'resetsetting') {
      if (args[0] === 'all') { S.reset(); return reply('♻️ Semua setting dikembalikan ke default.') }
      if (args[0] && S.META[args[0].toLowerCase()]) { S.reset(args[0].toLowerCase()); return reply(`♻️ *${args[0]}* dikembalikan ke default.`) }
      return reply(`Pakai: ${prefix}resetsetting <key> atau ${prefix}resetsetting all`)
    }
    if (args.length >= 2 && (command === 'set' || command === 'setting' || command === 'settings')) {
      const key = args[0].toLowerCase(), r = S.set(key, args.slice(1).join(' '))
      if (!r.ok) return reply('⚠️ ' + r.msg)
      return reply(`✅ *${key}* sekarang ${show(r.value)}`)
    }
    if (args.length === 1 && S.META[args[0].toLowerCase()]) {
      const k = args[0].toLowerCase()
      return reply(`*${k}* = ${show(S.get(k))}\n_${S.META[k][1]}_\n\nUbah: ${prefix}set ${k} <${S.META[k][0].replace('enum:', '')}>`)
    }
    let t = `${S.get('botname')}\n${B('PANEL PENGATURAN')}\n━━━━━━━━━━━━━━━━━━━━\n`
    for (const [g, keys] of Object.entries(GROUPS)) {
      t += `\n𓂀 ${B(g)}\n` + keys.map(k => `• ${k}: ${show(S.get(k))}`).join('\n') + '\n'
    }
    t += `\n_Ubah:_ ${prefix}set <key> <nilai>\n_Contoh:_ ${prefix}set autoread on\n_Reset:_ ${prefix}resetsetting <key|all>`
    reply(t)
  },
}
