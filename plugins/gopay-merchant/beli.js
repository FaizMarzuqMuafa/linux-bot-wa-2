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
import { storeReply, sendBtn, quick } from '../../lib/features/store/merchant/merchant.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { getDB, ACTIVE, STATUS, expireOrders, available, startStoreOrder } from '../../lib/features/store/shop/shop.js'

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
      const pr = d.products[body.toLowerCase()]
      if (!body) return reply(`Format: ${p}beli <kode>\nLihat daftar: ${p}produk`)
      if (!pr) return reply(`Produk "${body}" tidak ditemukan. Ketik ${p}produk untuk melihat daftar.`)
      if (available(pr) <= 0) return btn(`Maaf, *${pr.name}* sedang habis.`, [katalogBtn])

      const buyer = await toPN(sock, m.sender)
      const running = Object.values(d.orders).find(o => o.buyer === buyer && ACTIVE.has(o.status))
      if (running) {
          return btn(
              `Kamu masih punya order *${running.id}* (${STATUS[running.status]}).\n${running.status === 'pending' ? 'Bayar dulu atau batalkan ordernya.' : 'Tunggu konfirmasi owner ya.'}`,
              running.status === 'pending' ? [quick('🚫 Batalkan Order', S('batalorder')), quick('📸 Cara Kirim Bukti', S('bukti'))] : [riwayatBtn, katalogBtn]
          )
      }

      return startStoreOrder({ sock, m, pr, buyer, p, isOwner })
  }

  handler.command = ['beli']
  handler.tags = ['gopay-merchant']
  handler.help = ['beli']

  handler.native = true
  return handler
}

rbRegister("gopay-merchant/beli", feature)

let handler = (m, ctx) => rbRun("gopay-merchant/beli", m, ctx)

handler.command = ['beli']
handler.help = ['beli']
handler.tags = ['gopay-merchant']

export default handler
