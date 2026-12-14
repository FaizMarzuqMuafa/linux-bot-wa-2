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

  let handler = async (m, { sock, text, jid, reply, example, isAdmin, isOwner }) => {
      if (!isAdmin && !isOwner) return reply(global.mess.admin)
      try {
          if (!text) return example('Nama Grup Baru')
          await sock.groupUpdateSubject(jid, text.trim().slice(0, 100))
          return reply('Nama grup berhasil diubah.')
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['setnamegc', 'setting']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/setnamegc", feature)

let handler = (m, ctx) => rbRun("group/setnamegc", m, ctx)

handler.command = ['setnamegc', 'setting']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
