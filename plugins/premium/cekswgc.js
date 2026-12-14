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
import { wrapClassic } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m) => {
    console.log(
      JSON.stringify(m.message, null, 2)
    )

    m.reply('Pesan berhasil dilog ke console.')
  }

  handler.command = /^cekswgc$/i

  const __plugin = wrapClassic(handler)
  __plugin.tags = ['premium']
  __plugin.premium = true
  __plugin.limit = !!handler.limit

  __plugin.native = true
  return __plugin
}

rbRegister("premium/cekswgc", feature)

let handler = (m, ctx) => rbRun("premium/cekswgc", m, ctx)

handler.command = ['cekswgc']
handler.tags = ['premium']
handler.premium = true
handler.limit = false

export default handler
