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
import { KODE_BAHASA } from '../../lib/utils/file.js'
import { sleep } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { reply }) => {
      await reply(KODE_BAHASA)
      await sleep(2500)
      await reply('Kode bahasa ini dipakai untuk menentukan terjemahan dari bahasa apa ke bahasa apa. Contoh: id|en berarti dari Indonesia ke Inggris.')
  }

  handler.command = ['kodebahasa']
  handler.help = ['kodebahasa']
  handler.tags = ['tools']

  handler.native = true
  return handler
}

rbRegister("tools/kodebahasa", feature)

let handler = (m, ctx) => rbRun("tools/kodebahasa", m, ctx)

handler.command = ['kodebahasa']
handler.help = ['kodebahasa']
handler.tags = ['tools']

export default handler
