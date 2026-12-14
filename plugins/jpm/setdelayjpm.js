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
import { jpmSetCfg } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, reply, example }) => {
      const ms = parseInt(text)
      if (isNaN(ms) || ms < 500) return example('<ms>  (minimal 500, contoh: 3000)')
      jpmSetCfg('delayJpm', ms)
      return reply(`*▢ DELAY JPM*\n• Delay : ${ms}ms\n• Status : Berhasil diubah`)
  }

  handler.command = ['setdelayjpm']
  handler.tags = ['jpm']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("jpm/setdelayjpm", feature)

let handler = (m, ctx) => rbRun("jpm/setdelayjpm", m, ctx)

handler.command = ['setdelayjpm']
handler.tags = ['jpm']
handler.owner = true

export default handler
