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

  async function pickImage(m) {
      if (m.mtype === 'imageMessage') return m.download()
      if (m.quoted?.mtype === 'imageMessage') return m.quoted.download()
      return null
  }

  let handler = async (m, { sock, text, jid, reply, example, isAdmin, isOwner }) => {
      if (!isAdmin && !isOwner) return reply(global.mess.admin)
      try {
          const image = await pickImage(m)
          if (!image) return reply('Kirim foto dengan caption setppgc, atau reply foto dengan setppgc.')
          await sock.updateProfilePicture(jid, image)
          return reply('Foto grup berhasil diubah.')
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['setppgc']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/setppgc", feature)

let handler = (m, ctx) => rbRun("group/setppgc", m, ctx)

handler.command = ['setppgc']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
