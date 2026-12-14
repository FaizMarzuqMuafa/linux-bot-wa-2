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

let handler = async (m, { text, prefix, jid, sender, reply }) => {
    const g = gdata(jid)
    const raw = String(text || '').trim()

    const value = raw || m.quoted?.text || ''
    if (!value) return reply(`Aturannya belum diisi.\n\nContoh:\n${prefix}setrules 1. Dilarang spam\n2. Dilarang promosi\n\nAtau reply teks aturan lalu ketik ${prefix}setrules`)
    g.rules = { text: value.slice(0, 3000), auto: g.rules?.auto !== false, by: sender, at: Date.now() }
    save()
    return reply(`✅ Aturan grup disimpan dan akan dikirim otomatis ke member baru.\n\nLihat: ${prefix}rules\nMatikan kiriman otomatis: ${prefix}rules auto off`)
}

handler.command = ['setrules']
handler.help = ['setrules <teks>']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
