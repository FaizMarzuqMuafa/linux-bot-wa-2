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
import { pokerRun } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = (m, ctx) => pokerRun(m, ctx, 'leave')

  handler.command = ['poker-leave']
  handler.help = ['poker-leave']
  handler.tags = ['boardgame']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("boardgame/poker-leave", feature)

let handler = (m, ctx) => rbRun("boardgame/poker-leave", m, ctx)

handler.command = ['poker-leave']
handler.help = ['poker-leave']
handler.tags = ['boardgame']
handler.group = true

export default handler
