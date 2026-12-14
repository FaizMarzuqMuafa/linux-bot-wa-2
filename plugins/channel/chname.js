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
import { need, pickTarget, assertCanPost, setCurrent, getCurrent, explain } from './setch.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const p = prefix || '.'
      try {
          const t = await pickTarget(sock, String(text || ''), p)
          assertCanPost(t)
          need(sock, 'newsletterUpdateName')
          if (!t.rest) return reply(`Isi nama baru.\nContoh: ${p}chname Info Kaguya`)
          if (t.rest.length > 100) return reply('Nama saluran maksimal 100 karakter.')
          await sock.newsletterUpdateName(t.id, t.rest)
          if (getCurrent()?.id === t.id) setCurrent({ ...getCurrent(), name: t.rest })
          return reply(`✅ Nama saluran diubah menjadi *${t.rest}*.`)
      } catch (err) {
          console.log('[CH] chname:', err.message)
          return reply(`❌ ${explain(err)}`)
      }
  }

  handler.command = ['chname']
  handler.help = ['chname <nama>']
  handler.tags = ['channel']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("channel/chname", feature)

let handler = (m, ctx) => rbRun("channel/chname", m, ctx)

handler.command = ['chname']
handler.help = ['chname <nama>']
handler.tags = ['channel']
handler.owner = true

export default handler
