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
import { storeReply, quick, sendBtn, pollNow, cfg as merchantCfg } from '../../lib/features/store/merchant/merchant.js'
import { sewaData } from '../../lib/security/access-control.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { waError } from '../../lib/platform/whatsapp/client.js'
import { rp, STATUS, normId, expireOrders } from '../../lib/features/store/sewa/sewa.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, jid, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = String(text || '').trim()
      const d = sewaData()
      expireOrders()


      try {
          const buyer = await toPN(sock, m.sender)
          const id = normId(body.split(/\s+/)[0])
          const order = id
              ? d.orders[id]
              : Object.values(d.orders).filter(o => o.buyer === buyer).sort((a, b) => b.createdAt - a.createdAt)[0]
          if (!order || (!isOwner && order.buyer !== buyer)) return reply(`Kamu belum punya order sewa. Pesan dengan ${p}sewa <paket>.`)
          if (order.status === 'done') return sendBtn(sock, m.chat, { text: `✅ Order *${order.id}* sudah lunas, sewa sudah aktif.`, buttons: [quick('📜 Riwayat', `${p}riwayatorder`), quick('🏠 Menu Toko', `${p}store`)] }, m)
          if (!order.gw || !['pending', 'waiting', 'expired'].includes(order.status)) return reply(`Order *${order.id}* berstatus: ${STATUS[order.status] || order.status}.`)
          await pollNow()
          if (d.orders[order.id].status === 'done') return
          return sendBtn(sock, m.chat, {
              text: `⏳ Pembayaran *${order.id}* (${rp(order.total)}) belum terdeteksi.\nSistem mengecek otomatis tiap ${merchantCfg().pollSec} detik, tunggu sebentar setelah membayar.`,
              buttons: [quick('🔄 Cek Lagi', `${p}cekbayarsewa ${order.id}`), quick('🚫 Batalkan Order', `${p}batalsewa`), quick('🏠 Menu Toko', `${p}store`)]
          }, m)
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['cekbayarsewa']
  handler.tags = ['sewa-bot']
  handler.help = ['cekbayarsewa']

  handler.native = true
  return handler
}

rbRegister("sewa-bot/cekbayarsewa", feature)

let handler = (m, ctx) => rbRun("sewa-bot/cekbayarsewa", m, ctx)

handler.command = ['cekbayarsewa']
handler.help = ['cekbayarsewa']
handler.tags = ['sewa-bot']

export default handler
