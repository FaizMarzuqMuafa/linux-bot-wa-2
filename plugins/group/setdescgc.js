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
          if (!text) return example('Deskripsi baru (ketik "hapus" untuk mengosongkan)')
          await sock.groupUpdateDescription(jid, text.trim().toLowerCase() === 'hapus' ? '' : text.trim())
          return reply('Deskripsi grup berhasil diubah.')
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['setdescgc']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/setdescgc", feature)

let handler = (m, ctx) => rbRun("group/setdescgc", m, ctx)

handler.command = ['setdescgc']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
