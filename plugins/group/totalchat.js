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
import { getMeta, getMessageCounts, resetMessageCounts, memberId, waError } from '../../lib/platform/whatsapp/client.js'
import { formatWib } from '../../lib/core/runtime.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, jid, reply, isAdmin, isOwner }) => {
      try {
          if (/^(reset|clear)$/i.test(String(text).trim())) {
              if (!isAdmin && !isOwner) return reply(global.mess?.admin || 'Khusus admin grup.')
              resetMessageCounts(jid)
              return reply('Hitungan chat grup ini sudah di-reset. Penghitungan dimulai dari nol.')
          }

          const meta = await getMeta(sock, jid, true)
          const { since, counts } = getMessageCounts(jid)

          const used = new Set()
          const rows = []
          for (const p of meta.participants || []) {
              const keys = [...new Set([p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean).map(memberId))]
              let total = 0
              for (const k of keys) { total += counts[k] || 0; used.add(k) }
              if (total > 0) rows.push({ id: p.id, label: `@${memberId(p.id)}`, total, mention: true })
          }
          for (const [k, v] of Object.entries(counts)) {
              if (!used.has(k) && v > 0) rows.push({ label: `${k} (sudah keluar)`, total: v, mention: false })
          }

          if (!rows.length) return reply('Belum ada chat yang tercatat di grup ini.')
          rows.sort((a, b) => b.total - a.total)

          const sum = rows.reduce((n, r) => n + r.total, 0)
          const lines = rows.map(r => `${r.label} : ${r.total} chat`)

          return reply(
              `*TOTAL CHAT GRUP*\n\n` +
              `${lines.join('\n')}\n\n` +
              `Total : ${sum} chat dari ${rows.length} user\n` +
              `_Dihitung sejak ${formatWib(since)}_`,
              { mentions: rows.filter(r => r.mention).map(r => r.id) }
          )
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['totalchat']
  handler.help = ['totalchat']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/totalchat", feature)

let handler = (m, ctx) => rbRun("group/totalchat", m, ctx)

handler.command = ['totalchat']
handler.help = ['totalchat']
handler.tags = ['group']
handler.group = true

export default handler
