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
      if (!jpmStopJob('autoJpmTag')) return reply('❌ Auto JPM Tag tidak sedang berjalan.')
      return reply('*▢ AUTO JPM TAG*\n• Status : Dihentikan')
  }

  handler.command = ['stopautojpmtag']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/stopautojpmtag", feature)

let handler = (m, ctx) => rbRun("jpm/stopautojpmtag", m, ctx)

handler.command = ['stopautojpmtag']
handler.tags = ['jpm']
handler.owner = true

export default handler
