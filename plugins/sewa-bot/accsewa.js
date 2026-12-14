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
import { sewaData } from '../../lib/security/access-control.js'
import { waError } from '../../lib/platform/whatsapp/client.js'
import { STATUS, normId, expireOrders, finalizeSewa } from '../../lib/features/store/sewa/sewa.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, jid, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = String(text || '').trim()
      const d = sewaData()
      expireOrders()


      try {
          const id = normId(body.split(/\s+/)[0])
          const order = id && d.orders[id]
          if (!order) return reply(`Format: ${p}accsewa <id>   contoh: ${p}accsewa SWA-0001\nLihat daftar: ${p}pesanansewa`)
          if (order.status === 'done') return reply(`${id} sudah selesai sebelumnya.`)
          if (!['pending', 'waiting', 'expired'].includes(order.status)) return reply(`${id} berstatus ${STATUS[order.status]}, tidak bisa di-ACC.`)

          const fin = await finalizeSewa(order, sock, p)
          if (!fin.ok) return reply(fin.error)
          return reply(`✅ ${id} selesai. Sewa ${order.groupName || order.group} ${fin.extended ? 'diperpanjang' : 'aktif'} (${fin.until}).${fin.joinNote}`)
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['accsewa']
  handler.tags = ['sewa-bot']
  handler.help = ['accsewa']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("sewa-bot/accsewa", feature)

let handler = (m, ctx) => rbRun("sewa-bot/accsewa", m, ctx)

handler.command = ['accsewa']
handler.help = ['accsewa']
handler.tags = ['sewa-bot']
handler.owner = true

export default handler
