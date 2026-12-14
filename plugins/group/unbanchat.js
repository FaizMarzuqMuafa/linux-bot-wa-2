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
import { waError } from '../../lib/platform/whatsapp/client.js'
import { isChatBanned, setChatBanned } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { jid, isOwner, reply }) => {
      try {
          if (!isOwner) return reply(global.mess.owner)
          if (!isChatBanned(jid)) return reply('Grup ini tidak sedang di-banchat.')
          setChatBanned(jid, false)
          return reply('🔊 Banchat dicabut. Bot merespon lagi di grup ini.')
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['unbanchat']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/unbanchat", feature)

let handler = (m, ctx) => rbRun("group/unbanchat", m, ctx)

handler.command = ['unbanchat']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
