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
import { getMeta, getActivity, memberId } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {
  const DAY = 864e5

  let handler = async (m, { sock, text, jid, reply }) => {
      const meta = await getMeta(sock, jid, true)

      const days = Math.min(Math.max(parseInt(text) || 7, 1), 365)
      const { since, seen } = getActivity(jid)
      const trackedDays = (Date.now() - since) / DAY

      if (trackedDays < days) {
          return reply(`Bot baru memantau aktivitas selama ${trackedDays.toFixed(1)} hari, belum cukup untuk menilai ${days} hari.\nCoba lagi nanti atau pakai angka hari yang lebih kecil.`)
      }

      const limit = Date.now() - days * DAY
      const quiet = meta.participants.filter(p => {
          if (p.admin) return false
          const last = Math.max(0, ...[p.id, p.lid, p.phoneNumber, p.jid].filter(Boolean).map(id => seen[memberId(id)] || 0))
          return last < limit
      })

      if (!quiet.length) return reply(`Semua member sudah aktif dalam ${days} hari terakhir.`)

      const shown = quiet.slice(0, 60)
      return reply(
          `*▢ TIDAK AKTIF ${days} HARI* (${quiet.length})\n${shown.map(p => `-▢ @${memberId(p.id)}`).join('\n')}` +
          (quiet.length > shown.length ? `\n...dan ${quiet.length - shown.length} lainnya` : '') +
          `\n\n_Admin tidak dihitung. Untuk mengeluarkan: kick @user_`,
          { mentions: shown.map(p => p.id) }
      )
  }

  handler.command = ['inactive']
  handler.help = ['inactive [hari]']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/inactive", feature)

let handler = (m, ctx) => rbRun("group/inactive", m, ctx)

handler.command = ['inactive']
handler.help = ['inactive [hari]']
handler.tags = ['group']
handler.group = true

export default handler
