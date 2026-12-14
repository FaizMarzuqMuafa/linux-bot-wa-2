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
import { saveDB } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  const ON = /^(on|1|true|aktif|nyala)$/i
  const OFF = /^(off|0|false|mati|nonaktif)$/i

  let handler = async (m, { text, jid, prefix, isAdmin, isOwner, reply }) => {
      const cfg = (global.db.groups ||= {})
      const chat = (cfg[jid] ||= {})
      const arg = String(text || '').trim().split(/\s+/)[0]

      if (!ON.test(arg) && !OFF.test(arg)) {
          return reply(
              `📥 *AUTO DOWNLOAD*\n\nUnduh otomatis link TikTok, Instagram, YouTube, Facebook, dan Twitter/X.\n\n*COMMAND:*\n- \`${prefix}autodl on\` — Aktifkan di chat ini.\n- \`${prefix}autodl off\` — Matikan.\n\n*PENGGUNAAN:*\nStatus: ${chat.autodl ? '✅ ON' : '❌ OFF'}`
          )
      }
      if (m.isGroup && !isAdmin && !isOwner) return reply(global.mess.admin)

      const on = ON.test(arg)
      chat.autodl = on
      saveDB(global.db)
      return reply(on
          ? '✅ Auto-download *aktif*. Kirim link TikTok / IG / YouTube / FB / X dan bot akan mengunduhnya.'
          : '❌ Auto-download *dimatikan* di chat ini.')
  }

  handler.command = ['autodl']
  handler.help = ['autodl on/off']
  handler.tags = ['download']

  handler.native = true
  return handler
}

rbRegister("download/autodl", feature)

let handler = (m, ctx) => rbRun("download/autodl", m, ctx)

handler.command = ['autodl']
handler.help = ['autodl on/off']
handler.tags = ['download']

export default handler
