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
import { getMeta, memberId, waError } from '../../lib/platform/whatsapp/client.js'
import { findQuiet, parseDays } from '../../lib/features/group/commands/inactive-core.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { sock, text, prefix, jid, reply }) => {
      try {
          const tokens = String(text || '').split(/\s+/).filter(Boolean)
          const days = parseDays(tokens)

          const meta = await getMeta(sock, jid, true)
          const { quiet, error } = await findQuiet(sock, meta, jid, days)
          if (error) return reply(error)
          if (!quiet.length) return reply(`Semua member sudah aktif dalam ${days} hari terakhir.`)

          const shown = quiet.slice(0, 60)
          return reply(
              `*▢ TIDAK AKTIF ${days} HARI* (${quiet.length})\n${shown.map(p => `-▢ @${memberId(p.id)}`).join('\n')}` +
              (quiet.length > shown.length ? `\n...dan ${quiet.length - shown.length} lainnya` : '') +
              `\n\n_Admin tidak dihitung. Keluarkan semuanya: ${prefix}kickinaktif ${days}_`,
              { mentions: shown.map(p => p.id) }
          )
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['listinaktif']
  handler.help = ['listinaktif [hari]']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/listinaktif", feature)

let handler = (m, ctx) => rbRun("group/listinaktif", m, ctx)

handler.command = ['listinaktif']
handler.help = ['listinaktif [hari]']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
