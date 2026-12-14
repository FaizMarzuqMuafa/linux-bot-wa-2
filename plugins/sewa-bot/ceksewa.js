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
import { storeReply } from '../../lib/features/store/merchant/merchant.js'
import { formatDate, formatRemaining, sewaData, getRental } from '../../lib/security/access-control.js'
import { waError } from '../../lib/platform/whatsapp/client.js'
import { STATUS, expireOrders } from '../../lib/features/store/sewa/sewa.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, jid, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = String(text || '').trim()
      const d = sewaData()
      expireOrders()


      try {
          if (!m.isGroup) return reply(global.mess.group)
          const r = getRental(jid)
          if (!r) return reply(`Grup ini belum pernah menyewa bot.\nKetik ${p}sewa untuk melihat paket.`)
          const active = r.until === null || r.until > Date.now()
          return reply(
              `*▢ STATUS SEWA*\n\nStatus : ${active ? '✅ Aktif' : '⌛ Habis'}\n` +
              `Masa   : ${r.until === null ? 'Permanen' : `${active ? formatRemaining(r.until) + ' lagi' : 'habis sejak ' + formatDate(r.until)}\nBerakhir: ${formatDate(r.until)}`}\n` +
              `Paket  : ${r.plan || '-'}\nSejak  : ${formatDate(r.firstAdded || r.added)}`
          )
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['ceksewa']
  handler.tags = ['sewa-bot']
  handler.help = ['ceksewa']

  handler.native = true
  return handler
}

rbRegister("sewa-bot/ceksewa", feature)

let handler = (m, ctx) => rbRun("sewa-bot/ceksewa", m, ctx)

handler.command = ['ceksewa']
handler.help = ['ceksewa']
handler.tags = ['sewa-bot']

export default handler
