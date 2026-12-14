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
import { storeReply, quick, sendBtn } from '../../lib/features/store/merchant/merchant.js'
import { sewaData } from '../../lib/security/access-control.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { waError } from '../../lib/platform/whatsapp/client.js'
import { expireOrders } from '../../lib/features/store/sewa/sewa.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, jid, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = String(text || '').trim()
      const d = sewaData()
      expireOrders()


      try {
          const buyer = await toPN(sock, m.sender)
          const order = Object.values(d.orders).find(o => o.buyer === buyer && o.status === 'pending')
          if (!order) {
              const waiting = Object.values(d.orders).find(o => o.buyer === buyer && o.status === 'waiting')
              return reply(waiting ? `Order ${waiting.id} sudah kamu kirimi bukti bayar, hubungi owner kalau mau membatalkan.` : 'Tidak ada order sewa yang bisa dibatalkan.')
          }
          order.status = 'cancelled'
          saveDB(global.db)
          return sendBtn(sock, m.chat, { text: `🚫 Order ${order.id} dibatalkan.${order.gw ? '\nJangan bayar QR yang sudah dikirim ya.' : ''}`, buttons: [quick('Sewa Lagi', `${p}sewa`), quick('🏠 Menu Toko', `${p}store`)] }, m)
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['batalsewa']
  handler.tags = ['sewa-bot']
  handler.help = ['batalsewa']

  handler.native = true
  return handler
}

rbRegister("sewa-bot/batalsewa", feature)

let handler = (m, ctx) => rbRun("sewa-bot/batalsewa", m, ctx)

handler.command = ['batalsewa']
handler.help = ['batalsewa']
handler.tags = ['sewa-bot']

export default handler
