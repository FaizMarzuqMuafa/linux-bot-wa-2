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
import { updateConfigValue } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { command, text, reply, example }) => {
      if (!text) return example('Nama Baru')

      if (command === 'setnamaowner') {
          global.ownername = text.trim()
          updateConfigValue('ownername', text.trim())
          return reply(`Nama owner berhasil diubah jadi *${text.trim()}*.`)
      }

      if (command === 'setnamabot') {
          global.namebot = text.trim()
          updateConfigValue('namebot', text.trim())
          return reply(`Nama bot berhasil diubah jadi *${text.trim()}*.`)
      }
  }

  handler.command = ['setconfig', 'setnamaowner', 'setnamabot']
  handler.as = 'setnamaowner'
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/setconfig", feature)

let handler = (m, ctx) => rbRun("owner/setconfig", m, ctx)

handler.command = ['setconfig', 'setnamaowner', 'setnamabot']
handler.tags = ['owner']
handler.owner = true
handler.as = 'setnamaowner'

export default handler
