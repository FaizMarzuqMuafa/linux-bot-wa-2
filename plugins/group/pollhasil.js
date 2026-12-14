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

import { rememberSock } from '../../lib/features/group/group-social.js'
import { render, getPoll } from '../../lib/features/group/commands/poll-core.js'

let handler = async (m, { sock, prefix, jid, reply }) => {
    rememberSock(sock)
    const p = await getPoll(jid, sock, reply, prefix)
    if (!p) return

    return reply(render(p))
}

handler.command = ['pollhasil']
handler.help = ['pollhasil']
handler.tags = ['group']
handler.group = true

export default handler
