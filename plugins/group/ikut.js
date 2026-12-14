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

import { groupData, save, num, rememberSock } from '../../lib/features/group/group-social.js'
import { finish } from '../../lib/features/group/commands/giveaway-core.js'

let handler = async (m, { sock, prefix, jid, reply, isAdmin }) => {
    rememberSock(sock)
    const g = groupData(jid).giveaway
    const active = g && !g.done

    if (!active) return reply(`Tidak ada giveaway aktif.${isAdmin ? ` Mulai: ${prefix}giveaway Hadiah | 10m | 1` : ''}`)

    if (Date.now() >= g.until) { await finish(jid, g, sock); return }
    const me = num(m.sender)
    if (g.users[me]) return reply('Kamu sudah terdaftar 👍')
    g.users[me] = { jid: m.sender, name: m.pushName || me }
    save()
    return reply(`✅ @${me} resmi ikut giveaway! Total peserta: *${Object.keys(g.users).length}*`, { mentions: [m.sender] })
}

handler.command = ['ikut']
handler.help = ['ikut']
handler.tags = ['group']
handler.group = true

export default handler
