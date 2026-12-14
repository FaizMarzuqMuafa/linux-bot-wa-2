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

import { gdata } from '../../lib/features/group/admin-tools.js'

let handler = async (m, { text, prefix, jid, reply }) => {
    const g = gdata(jid)
    const notes = (g.notes ||= {})
    const raw = String(text || '').trim()
    const name = (raw.split(/\s+/)[0] || '').toLowerCase()

    if (!name) return reply(`Contoh: ${prefix}note jadwal\nDaftar catatan: ${prefix}listnote`)
    if (!notes[name]) return reply(`Catatan *${name}* tidak ada. Lihat daftar dengan ${prefix}listnote`)
    return reply(`📝 *${name}*\n\n${notes[name].text}`)
}

handler.command = ['note']
handler.help = ['note <nama>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
