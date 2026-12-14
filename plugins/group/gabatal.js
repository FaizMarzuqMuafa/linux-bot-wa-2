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

import { groupData, save, rememberSock } from '../../lib/features/group/group-social.js'

let handler = async (m, { sock, prefix, jid, reply, isAdmin, isOwner }) => {
    rememberSock(sock)
    const g = groupData(jid).giveaway
    const active = g && !g.done

    if (!active) return reply(`Tidak ada giveaway aktif.${isAdmin ? ` Mulai: ${prefix}giveaway Hadiah | 10m | 1` : ''}`)

    if (!isAdmin && !isOwner) return reply(global.mess.admin)
    g.done = true
    save()
    return reply('Giveaway dibatalkan.')
}

handler.command = ['gabatal']
handler.help = ['gabatal']
handler.tags = ['group']
handler.group = true

export default handler
