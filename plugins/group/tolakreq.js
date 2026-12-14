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

import { ACCESS, denied, processRequests } from '../../lib/features/group/commands/accreq-core.js'

let handler = async (m, ctx) => {
    const cmd = String(ctx.command || '').toLowerCase()
    if (await denied(m, ctx, ACCESS[cmd] || { group: true, admin: true })) return
    return processRequests(m, ctx)
}

handler.command = ['tolakreq', 'tolakjoin']
handler.help = ['tolakreq <all|jumlah|nomor>']
handler.tags = ['group']

export default handler
