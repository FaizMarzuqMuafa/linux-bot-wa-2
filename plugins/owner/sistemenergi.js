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
import { onOff, setFeature, savedNote } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, reply }) => {
      const mode = onOff(String(text || '').trim().split(/\s+/)[0])
      const on = global.features?.useLimit !== false
      if (mode === null) return reply(`*▢ SISTEM LIMIT*\nStatus : *${on ? '🔋 Aktif (command memotong limit)' : '♾️ Nonaktif (unlimited)'}*\n\n${prefix}sistemenergi on\n${prefix}sistemenergi off`)
      const saved = setFeature('useLimit', !!mode)
      return reply(`･ﾟ✦ Sistem limit *${mode ? 'diaktifkan' : 'dimatikan (unlimited)'}*.${savedNote(saved)}`)
  }

  handler.command = ['sistemenergi', 'sistemlimit', 'energimode', 'limitmode']
  handler.help = ['sistemenergi on/off']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/sistemenergi", feature)

let handler = (m, ctx) => rbRun("owner/sistemenergi", m, ctx)

handler.command = ['sistemenergi', 'sistemlimit', 'energimode', 'limitmode']
handler.help = ['sistemenergi on/off']
handler.tags = ['owner']
handler.owner = true

export default handler
