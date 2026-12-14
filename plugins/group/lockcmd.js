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

import { matchPlugin } from '../../lib/core/plugin-engine.js'
import { gdata, save } from '../../lib/features/group/admin-tools.js'

const PROTECTED = new Set(['lockcmd', 'unlockcmd'])

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const list = (g.lockcmd ||= [])
    const name = String(text || '').trim().toLowerCase().replace(/^[^a-z0-9]+/, '').split(/\s+/)[0] || ''

    if (!name || name === 'list') {
        return reply(list.length
            ? `*▢ COMMAND TERKUNCI* (${list.length})\n${list.map(c => `-▢ ${prefix}${c}`).join('\n')}\n\nBuka kunci: ${prefix}unlockcmd <command>\nTerkunci artinya hanya admin dan owner yang bisa memakai.`
            : `Belum ada command yang dikunci.\nContoh: ${prefix}lockcmd sticker`)
    }

    if (PROTECTED.has(name)) return reply('Command ini tidak bisa dikunci.')
    const exists = Object.values(global.plugins || {}).some(pl => matchPlugin(pl, name))
    if (!exists) return reply(`Command *${name}* tidak ditemukan.`)
    if (list.includes(name)) return reply(`Command *${name}* sudah dikunci.`)
    if (list.length >= 100) return reply('Maksimal 100 command terkunci per grup.')
    list.push(name)
    save()
    return reply(`🔒 Command *${name}* dikunci, hanya admin dan owner yang bisa memakainya di grup ini.`)
}

handler.command = ['lockcmd']
handler.help = ['lockcmd <command>', 'lockcmd list']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
