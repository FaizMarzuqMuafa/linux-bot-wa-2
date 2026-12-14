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

import { statusFitur, startFitur } from '../../lib/core/global-features.js'

startFitur()

let handler = async (m, { reply, prefix }) => {
    return reply(`⚙️ *STATUS FITUR*\n\n${statusFitur()}\n\nAuto backup: *${prefix || '.'}setbackup*`)
}

handler.help = ['fitur']
handler.tags = ['owner']
handler.command = ['fitur']
handler.owner = true

export default handler
