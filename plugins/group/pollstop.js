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

import { num, rememberSock } from '../../lib/features/group/group-social.js'
import { closePoll, getPoll } from '../../lib/features/group/commands/poll-core.js'

let handler = async (m, { sock, prefix, jid, reply, isAdmin, isOwner }) => {
    rememberSock(sock)
    const p = await getPoll(jid, sock, reply, prefix)
    if (!p) return
    const me = num(m.sender)

    if (p.closed) return reply('Polling sudah ditutup.')
    if (me !== p.by && !isAdmin && !isOwner) return reply('Hanya pembuat polling atau admin yang bisa menutup.')
    return closePoll(jid, p, sock)
}

handler.command = ['pollstop']
handler.help = ['pollstop']
handler.tags = ['group']
handler.group = true

export default handler
