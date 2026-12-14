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

import { waError } from '../../lib/platform/whatsapp/client.js'
import { runMemberList } from '../../lib/features/group/commands/member-list.js'

let handler = async (m, ctx) => {
    try {
        return await runMemberList('blmember', m, ctx)
    } catch (e) {
        return ctx.reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['blmember']
handler.help = ['blmember add|del|list @user']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
