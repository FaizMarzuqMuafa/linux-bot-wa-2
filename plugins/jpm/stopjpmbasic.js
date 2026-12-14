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


const feature = async ({ rbG, rbLib }) => {  let handler = async (m, { reply }) => {
      if (!global.__jpmBasicRunning) return reply('❌ Tidak ada JPM Basic yang sedang berjalan.')
      global.__jpmBasicStop = true
      return reply('*▢ STOP JPM BASIC*\n• Status : Menghentikan JPM Basic...')
  }

  handler.command = ['stopjpmbasic', 'stopjpmb']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/stopjpmbasic", feature)

let handler = (m, ctx) => rbRun("jpm/stopjpmbasic", m, ctx)

handler.command = ['stopjpmbasic', 'stopjpmb']
handler.tags = ['jpm']
handler.owner = true

export default handler
