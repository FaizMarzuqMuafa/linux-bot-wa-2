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

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, jid, reply, isAdmin, isOwner }) => {
      try {
          if (!isAdmin && !isOwner) return reply(global.mess.admin)
          const code = await sock.groupRevokeInvite(jid)
          return reply(`Link grup berhasil direset.\n\nhttps://chat.whatsapp.com/${code}`)
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['resetlink']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/resetlink", feature)

let handler = (m, ctx) => rbRun("group/resetlink", m, ctx)

handler.command = ['resetlink']
handler.tags = ['group']
handler.group = true

export default handler
