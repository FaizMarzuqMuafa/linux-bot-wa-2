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

import { groupData, rememberSock } from '../../lib/features/group/group-social.js'
import { finish } from '../../lib/features/group/commands/giveaway-core.js'

let handler = async (m, { sock, prefix, jid, reply, isAdmin, isOwner }) => {
    rememberSock(sock)
    const g = groupData(jid).giveaway
    const active = g && !g.done

    if (!active) return reply(`Tidak ada giveaway aktif.${isAdmin ? ` Mulai: ${prefix}giveaway Hadiah | 10m | 1` : ''}`)

    if (!isAdmin && !isOwner) return reply(global.mess.admin)
    return finish(jid, g, sock)
}

handler.command = ['gaend']
handler.help = ['gaend']
handler.tags = ['group']
handler.group = true

export default handler
