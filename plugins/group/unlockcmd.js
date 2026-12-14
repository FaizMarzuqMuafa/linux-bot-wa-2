/**

* Kaguya Multi Device — WhatsApp & Tele Bot
* 
* Library      : whiskeysockets baileys
* Type         : Plugins | ESM Modules
* Creator      : YannRzy Tech
* Owner        : ImYanXian
* Recode       : (Your Name)
* 
* Developer Channels:
* • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
*
* Info Update Kaguya Channels:
* • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
* 
* License      : Proprietary (lihat LICENSE)
* Copyright © YannRzy Tech 2026
* All Rights Reserved.
*
* Dilarang menghapus credit, menjual ulang, atau menyebarkan
* script ini tanpa izin tertulis dari YannRzy Tech.

**/

import { gdata, save } from '../../lib/features/group/admin-tools.js'

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const list = (g.lockcmd ||= [])
    const name = String(text || '').trim().toLowerCase().replace(/^[^a-z0-9]+/, '').split(/\s+/)[0] || ''

    if (!name) return reply(`Contoh: ${prefix}unlockcmd sticker`)

    if (name === 'all') {
        g.lockcmd = []
        save()
        return reply('🔓 Semua command dibuka kuncinya.')
    }
    const idx = list.indexOf(name)
    if (idx === -1) return reply(`Command *${name}* tidak sedang dikunci.`)
    list.splice(idx, 1)
    save()
    return reply(`🔓 Command *${name}* dibuka kuncinya.`)
}

handler.command = ['unlockcmd']
handler.help = ['unlockcmd <command>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
