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
import { listReminders, userOf, formatRemaining } from '../../lib/security/access-control.js'
import { formatWib } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  const mine = (r, sender) => userOf(r.sender) === userOf(sender)

  let handler = async (m, { prefix, sender, reply }) => {
      const rows = listReminders().filter(r => mine(r, sender)).sort((a, b) => a.due - b.due)
      if (!rows.length) return reply('Kamu belum punya pengingat aktif.')
      return reply(
          `*▢ PENGINGATMU* (${rows.length})\n\n` +
          rows.map((r, i) => `${i + 1}. ${r.text.slice(0, 80)}\n   ⏰ ${formatWib(r.due)} (${formatRemaining(r.due)} lagi)`).join('\n') +
          `\n\nHapus: ${prefix}delingat <nomor | all>`
      )
  }

  handler.command = ['listingat']
  handler.help = ['listingat']
  handler.tags = ['tools']

  handler.native = true
  return handler
}

rbRegister("tools/listingat", feature)

let handler = (m, ctx) => rbRun("tools/listingat", m, ctx)

handler.command = ['listingat']
handler.help = ['listingat']
handler.tags = ['tools']

export default handler
