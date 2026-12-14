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
import { clones, stopJadibot } from '../../lib/platform/whatsapp/client/jadibot.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, reply }) => {
      const numbers = [...clones.keys()]
      if (!numbers.length) return reply('Tidak ada sesi jadibot yang aktif.')
      if (!/^(ya|yes|y)$/i.test(String(text || '').trim())) return reply(`⚠️ Ini akan menghentikan *${numbers.length}* sesi jadibot dan menghapus sesinya.\nKetik: *${prefix}stopalljadibot ya*`)
      let stopped = 0
      for (const n of numbers) {
          try {
              await stopJadibot(n)
              stopped++
          } catch {}
      }
      return reply(`🛑 *JADIBOT DIHENTIKAN*\n\nBerhasil : ${stopped}/${numbers.length}\nUser perlu menjalankan jadibot lagi untuk menyambung ulang.`)
  }

  handler.command = ['stopalljadibot', 'stopsemuajadibot', 'killalljadibots']
  handler.help = ['stopalljadibot']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/stopalljadibot", feature)

let handler = (m, ctx) => rbRun("owner/stopalljadibot", m, ctx)

handler.command = ['stopalljadibot', 'stopsemuajadibot', 'killalljadibots']
handler.help = ['stopalljadibot']
handler.tags = ['owner']
handler.owner = true

export default handler
