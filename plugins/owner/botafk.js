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
import { ownerSet, commit, fmtSpan } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, reply }) => {
      const set = ownerSet()
      const cur = set.botafk

      if (cur?.active) {
          set.botafk = { active: false }
          commit()
          return reply(`✅ *BOT KEMBALI ONLINE*\n\nDurasi AFK : ${fmtSpan(Date.now() - cur.since)}\nAlasan     : ${cur.reason || '-'}`)
      }

      const reason = String(text || '').trim() || 'AFK'
      set.botafk = { active: true, reason, since: Date.now() }
      commit()
      return reply(`💤 *BOT AFK AKTIF*\n\nAlasan : ${reason}\n\nUser lain yang memakai command akan mendapat pemberitahuan AFK. Ketik command ini lagi untuk kembali online.`)
  }

  handler.command = ['botafk', 'afkbot', 'afkmode']
  handler.help = ['botafk <alasan>']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/botafk", feature)

let handler = (m, ctx) => rbRun("owner/botafk", m, ctx)

handler.command = ['botafk', 'afkbot', 'afkmode']
handler.help = ['botafk <alasan>']
handler.tags = ['owner']
handler.owner = true

export default handler
