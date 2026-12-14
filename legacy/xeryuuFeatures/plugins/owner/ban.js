/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const fs = require('fs'), path = require('path')
const FILE = path.join(__dirname, '..', '..', 'lib', 'database', 'banned.json')
const read = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')) } catch { return [] } }
module.exports = {
  name: 'ban', menu: ['ban', 'unban', 'listban'], alias: ['unban', 'listban'], category: 'owner', desc: 'Blokir user dari bot (.ban 628xx / reply)', owner: true,
  run: async ({ reply, m, text, command, prefix }) => {
    let list = read()
    if (command === 'listban') return reply(list.length ? '🚫 *DAFTAR BAN*\n' + list.map((x, i) => `${i + 1}. @${x.split('@')[0]}`).join('\n') : 'Belum ada user di-ban.')
    const num = (m.quoted ? m.quoted.sender : text).toString().replace(/[^0-9]/g, '')
    if (!num) return reply(`Contoh: ${prefix}${command} 628xxx atau reply pesan user`)
    const jid = num + '@s.whatsapp.net'
    if (global.owner.includes(num)) return reply('Owner tidak bisa di-ban.')
    if (command === 'ban') { if (!list.includes(jid)) list.push(jid); reply(`🚫 @${num} diblokir dari bot.`) }
    else { list = list.filter(x => x !== jid); reply(`✅ @${num} dibuka blokirnya.`) }
    fs.writeFileSync(FILE, JSON.stringify(list, null, 2))
  },
}
