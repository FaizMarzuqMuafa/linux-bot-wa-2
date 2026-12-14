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
import { getStats, resetStats } from '../../lib/security/access-control.js'
import { formatWib } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  const MEDAL = ['🥇', '🥈', '🥉']

  let handler = async (m, { text, isOwner, reply }) => {
      if (/^reset$/i.test(String(text).trim())) {
          if (!isOwner) return reply(global.mess.owner)
          resetStats()
          return reply('✅ Statistik command di-reset.')
      }

      const s = getStats()
      if (!s.total) return reply('Belum ada command yang tercatat.')

      const cmds = s.commands.slice(0, 10).map(([k, n], i) => `${MEDAL[i] || `${i + 1}.`} ${k} — ${n}x`).join('\n')
      const users = s.users.slice(0, 5).map(([k, n], i) => `${MEDAL[i] || `${i + 1}.`} ${k} — ${n} command`).join('\n')
      return reply(
          `*▢ STATISTIK BOT*\n\n` +
          `Total command : ${s.total.toLocaleString('id-ID')}\n` +
          `Hari ini      : ${s.today.toLocaleString('id-ID')}\n` +
          `Dihitung sejak ${formatWib(s.since)}\n\n` +
          `*Command terpopuler*\n${cmds}\n\n*User paling aktif*\n${users}`
      )
  }

  handler.command = ['topcmd']
  handler.help = ['topcmd']
  handler.tags = ['main']

  handler.native = true
  return handler
}

rbRegister("main/topcmd", feature)

let handler = (m, ctx) => rbRun("main/topcmd", m, ctx)

handler.command = ['topcmd']
handler.help = ['topcmd']
handler.tags = ['main']

export default handler
