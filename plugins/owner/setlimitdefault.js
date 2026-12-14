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

import { rbRun, rbRegister, defaultLimit } from '../../lib/core/plugin-engine.js'
import { parseCount, setFeature, savedNote } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, reply }) => {
      const n = parseCount(String(text || '').trim().split(/\s+/)[0])
      const current = defaultLimit()
      if (n === null || n === undefined || !String(text || '').trim()) return reply(`*▢ LIMIT DEFAULT*\nSaat ini : *${current}*\n\n${prefix}setlimitdefault 50\n\nBerlaku untuk user baru dan saat limit direset.\nTersimpan di config.js → global.features.defaultLimit`)
      if (n < 1 || n > 1000) return reply('Limit default harus antara 1 sampai 1000.')
      const saved = setFeature('defaultLimit', n)
      return reply(`･ﾟ✦ Limit default diubah jadi *${n}*.${savedNote(saved)}`)
  }

  handler.command = ['setlimitdefault', 'setdefaultlimit', 'limitdefault']
  handler.help = ['setlimitdefault <jumlah>']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/setlimitdefault", feature)

let handler = (m, ctx) => rbRun("owner/setlimitdefault", m, ctx)

handler.command = ['setlimitdefault', 'setdefaultlimit', 'limitdefault']
handler.help = ['setlimitdefault <jumlah>']
handler.tags = ['owner']
handler.owner = true

export default handler
