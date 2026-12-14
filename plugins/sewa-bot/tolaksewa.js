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
import { storeReply, sendThumb } from '../../lib/features/store/merchant/merchant.js'
import { sewaData } from '../../lib/security/access-control.js'
import { waError } from '../../lib/platform/whatsapp/client.js'
import { STATUS, normId, expireOrders } from '../../lib/features/store/sewa/sewa.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, jid, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = String(text || '').trim()
      const d = sewaData()
      expireOrders()


      try {
          const [idRaw, ...why] = body.split(/\s+/)
          const id = normId(idRaw)
          const order = id && d.orders[id]
          if (!order) return reply(`Format: ${p}tolaksewa <id> [alasan]   contoh: ${p}tolaksewa SWA-0001 nominal tidak sesuai`)
          if (!['pending', 'waiting', 'expired'].includes(order.status)) return reply(`${id} berstatus ${STATUS[order.status]}, tidak bisa ditolak.`)
          order.status = 'rejected'
          order.reason = why.join(' ').trim()
          saveDB(global.db)
          await sendThumb(sock, order.buyer, {
              text: `❌ *ORDER SEWA DITOLAK*\n\n🧾 ${order.id}\n🤖 ${order.planName}\n${order.reason ? `📝 Alasan: ${order.reason}\n` : ''}\nKalau merasa sudah membayar, hubungi owner dengan menyertakan bukti bayar.`
          }).catch(() => null)
          return reply(`❌ ${id} ditolak dan pembeli diberi tahu.`)
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['tolaksewa']
  handler.tags = ['sewa-bot']
  handler.help = ['tolaksewa']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("sewa-bot/tolaksewa", feature)

let handler = (m, ctx) => rbRun("sewa-bot/tolaksewa", m, ctx)

handler.command = ['tolaksewa']
handler.help = ['tolaksewa']
handler.tags = ['sewa-bot']
handler.owner = true

export default handler
