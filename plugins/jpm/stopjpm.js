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
      if (!global.__jpmRunning) return reply('❌ Tidak ada JPM yang sedang berjalan.')
      global.__jpmStop = true
      return reply('*▢ STOP JPM*\n• Status : Menghentikan proses JPM...')
  }

  handler.command = ['stopjpm', 'stopjasher', 'stopjaser']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/stopjpm", feature)

let handler = (m, ctx) => rbRun("jpm/stopjpm", m, ctx)

handler.command = ['stopjpm', 'stopjasher', 'stopjaser']
handler.tags = ['jpm']
handler.owner = true

export default handler
