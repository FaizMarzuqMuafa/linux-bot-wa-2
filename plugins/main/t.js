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

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'
import { countCommands } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { reply }) => {
      const total = countCommands().toLocaleString('id-ID')
      const botName = global.namebot ? String(global.namebot) : 'BOT'

      return reply(`📊 *TOTAL COMMAND ${botName.toUpperCase()}*\n\nTotal command : *${total}*`)
  }

  handler.command = ['t']
  handler.help = ['t']
  handler.tags = ['main']

  handler.native = true
  return handler
}

rbRegister("main/t", feature)

let handler = (m, ctx) => rbRun("main/t", m, ctx)

handler.command = ['t']
handler.help = ['t']
handler.tags = ['main']

export default handler
