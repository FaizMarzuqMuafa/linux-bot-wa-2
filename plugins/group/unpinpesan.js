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

let handler = async (m, { sock, jid, reply }) => {
    if (!m.quoted?.id) return reply('Reply pesan yang mau dilepas sematannya.')

    try {
        await sock.sendMessage(jid, { pin: m.quoted.fakeKey, type: 2 })
        return reply('📌 Sematan pesan dilepas.')
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['unpinpesan']
handler.help = ['unpinpesan']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
