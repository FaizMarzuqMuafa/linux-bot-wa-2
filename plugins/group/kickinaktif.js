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
import { getMeta, waError } from '../../lib/platform/whatsapp/client.js'
import { sleep } from '../../lib/core/runtime.js'
import { findQuiet, parseDays } from '../../lib/features/group/commands/inactive-core.js'

const feature = async ({ rbG, rbLib }) => {
  const MAX_KICK = 100

  let handler = async (m, { sock, text, prefix, jid, reply }) => {
      try {
          const tokens = String(text || '').split(/\s+/).filter(Boolean)
          const days = parseDays(tokens)
          const confirm = tokens.some(t => /^(ya|yes|y)$/i.test(t))

          const meta = await getMeta(sock, jid, true)
          const { quiet, error } = await findQuiet(sock, meta, jid, days)
          if (error) return reply(error)
          if (!quiet.length) return reply(`Semua member sudah aktif dalam ${days} hari terakhir.`)

          const targets = quiet.slice(0, MAX_KICK)
          if (!confirm) {
              return reply(
                  `⚠️ *${targets.length} member* tidak aktif ${days} hari akan dikeluarkan` +
                  (quiet.length > MAX_KICK ? ` (dari total ${quiet.length}, maks ${MAX_KICK} sekali jalan)` : '') +
                  `.\nLihat daftarnya: ${prefix}listinaktif ${days}\n\nKetik *${prefix}kickinaktif ${days} ya* untuk melanjutkan.`
              )
          }

          await reply(`Mengeluarkan ${targets.length} member...`)
          let ok = 0
          for (let i = 0; i < targets.length; i += 5) {
              const batch = targets.slice(i, i + 5).map(p => p.id)
              const res = await sock.groupParticipantsUpdate(jid, batch, 'remove')
              ok += (res || []).filter(r => String(r.status) === '200').length
              if (i + 5 < targets.length) await sleep(2000)
          }
          return reply(`✅ Selesai. ${ok} dari ${targets.length} member dikeluarkan.`)
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['kickinaktif']
  handler.help = ['kickinaktif [hari]']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/kickinaktif", feature)

let handler = (m, ctx) => rbRun("group/kickinaktif", m, ctx)

handler.command = ['kickinaktif']
handler.help = ['kickinaktif [hari]']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
