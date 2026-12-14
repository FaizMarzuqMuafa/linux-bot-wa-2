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
import { jpmStopJob } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { reply }) => {
      if (!jpmStopJob('autoSwgc')) return reply('❌ Auto SWGC tidak sedang berjalan.')
      return reply('*▢ AUTO SWGC*\n• Status : Dihentikan')
  }

  handler.command = ['stopautoswgc']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/stopautoswgc", feature)

let handler = (m, ctx) => rbRun("jpm/stopautoswgc", m, ctx)

handler.command = ['stopautoswgc']
handler.tags = ['jpm']
handler.owner = true

export default handler
