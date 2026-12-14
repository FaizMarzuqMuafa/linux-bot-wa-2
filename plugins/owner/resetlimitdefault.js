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
import { setFeature, savedNote } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { reply }) => {
      const saved = setFeature('defaultLimit', 20)
      return reply(`･ﾟ✦ Limit default dikembalikan ke *20*.${savedNote(saved)}`)
  }

  handler.command = ['resetlimitdefault', 'defaultlimitreset']
  handler.help = ['resetlimitdefault']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/resetlimitdefault", feature)

let handler = (m, ctx) => rbRun("owner/resetlimitdefault", m, ctx)

handler.command = ['resetlimitdefault', 'defaultlimitreset']
handler.help = ['resetlimitdefault']
handler.tags = ['owner']
handler.owner = true

export default handler
