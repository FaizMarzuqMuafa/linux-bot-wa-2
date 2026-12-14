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
import { storeReply, sendBtn, quick } from '../../lib/features/store/merchant/merchant.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { getDB, STATUS, normId, expireOrders } from '../../lib/features/store/shop/shop.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const S = (sub, args = '') => `${p}${sub}${args ? ` ${args}` : ''}`
      const btn = (text, buttons, o = {}) => sendBtn(sock, m.chat, { text, buttons, ...o }, m)
      const katalogBtn = quick('🛍 Katalog', S('produk'))
      const riwayatBtn = quick('🧾 Riwayat', S('riwayat'))
      const cut = (str, n) => (String(str).length > n ? `${String(str).slice(0, n - 1)}…` : String(str))
      autoSeed()
      const d = getDB()
      expireOrders()
      const [idRaw, ...why] = body.split(/\s+/)
      const id = normId(idRaw)
      const order = id && d.orders[id]
      if (!order) return reply(`Format: ${p}tolak <id> [alasan]   contoh: ${p}tolak INV-0001 nominal tidak sesuai`)
      if (!['pending', 'waiting', 'expired'].includes(order.status)) return reply(`${id} berstatus ${STATUS[order.status]}, tidak bisa ditolak.`)
      order.status = 'rejected'
      order.reason = why.join(' ').trim()
      saveDB(global.db)
      await sendBtn(sock, order.buyer, {
          text: `❌ *ORDER DITOLAK*\n\n🧾 ${order.id}\n🛍️ ${order.name}\n${order.reason ? `📝 Alasan: ${order.reason}\n` : ''}\nKalau merasa sudah membayar, hubungi owner dengan menyertakan bukti bayar.`,
          buttons: [katalogBtn, riwayatBtn]
      })
      return btn(`❌ ${id} ditolak dan pembeli diberi tahu.`, [quick('📦 Pesanan', S('pesanan')), quick('📊 Rekap', S('rekap'))])
  }

  handler.command = ['tolak']
  handler.tags = ['store']
  handler.help = ['tolak']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/tolak", feature)

let handler = (m, ctx) => rbRun("store/tolak", m, ctx)

handler.command = ['tolak']
handler.help = ['tolak']
handler.tags = ['store']
handler.owner = true

export default handler
