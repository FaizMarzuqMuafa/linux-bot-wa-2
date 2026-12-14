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
import { need, pickTarget, assertCanPost, explain } from './setch.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const p = prefix || '.'
      try {
          const t = await pickTarget(sock, String(text || ''), p)
          assertCanPost(t)
          need(sock, 'newsletterUpdateDescription')
          if (!t.rest) return reply(`Isi deskripsi baru.\nContoh: ${p}chdesc Pembaruan fitur bot`)
          if (t.rest.length > 500) return reply('Deskripsi maksimal 500 karakter.')
          await sock.newsletterUpdateDescription(t.id, t.rest)
          return reply(`✅ Deskripsi saluran *${t.name}* diperbarui.`)
      } catch (err) {
          console.log('[CH] chdesc:', err.message)
          return reply(`❌ ${explain(err)}`)
      }
  }

  handler.command = ['chdesc']
  handler.help = ['chdesc <teks>']
  handler.tags = ['channel']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("channel/chdesc", feature)

let handler = (m, ctx) => rbRun("channel/chdesc", m, ctx)

handler.command = ['chdesc']
handler.help = ['chdesc <teks>']
handler.tags = ['channel']
handler.owner = true

export default handler
