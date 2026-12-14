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
import { MIN_PRICE, getDB, rp, expireOrders } from '../../lib/features/store/shop/shop.js'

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
      const [codeRaw, fieldRaw, ...rest] = body.split('|').map(s => s.trim())
      const pr = d.products[String(codeRaw || '').toLowerCase()]
      const value = rest.join('|').trim()
      const field = String(fieldRaw || '').toLowerCase()
      if (!pr || !['nama', 'harga', 'deskripsi'].includes(field) || !value) {
          return reply(`Format: ${p}editproduk kode|nama/harga/deskripsi|nilai baru\nContoh: ${p}editproduk netflix|harga|27000`)
      }
      if (field === 'nama') pr.name = value
      if (field === 'deskripsi') pr.desc = value
      if (field === 'harga') {
          const price = Number(value.replace(/[.,\s]/g, ''))
          if (!Number.isInteger(price) || price < MIN_PRICE) return reply(`Harga tidak valid (minimal ${rp(MIN_PRICE)}).`)
          pr.price = price
      }
      saveDB(global.db)
      return reply(`✅ ${pr.code}: ${field} diubah.`)
  }

  handler.command = ['editproduk']
  handler.tags = ['store']
  handler.help = ['editproduk']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/editproduk", feature)

let handler = (m, ctx) => rbRun("store/editproduk", m, ctx)

handler.command = ['editproduk']
handler.help = ['editproduk']
handler.tags = ['store']
handler.owner = true

export default handler
