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
import { need, pickTarget, explain } from './setch.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      try {
          need(sock, 'newsletterUnfollow')
          const t = await pickTarget(sock, text, prefix)
          await sock.newsletterUnfollow(t.id)
          return reply(`✅ Berhenti mengikuti saluran: *${t.name}*`)
      } catch (err) {
          console.log('[CH] chunfollow:', err.message)
          return reply(`❌ ${explain(err)}${/Belum ada saluran/.test(String(err.message)) ? '' : `\nContoh: ${prefix || '.'}chunfollow <link saluran>`}`)
      }
  }

  handler.command = ['chunfollow']
  handler.help = ['chunfollow <link>']
  handler.tags = ['channel']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("channel/chunfollow", feature)

let handler = (m, ctx) => rbRun("channel/chunfollow", m, ctx)

handler.command = ['chunfollow']
handler.help = ['chunfollow <link>']
handler.tags = ['channel']
handler.owner = true

export default handler
