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
      const [codeRaw, name, priceRaw, ...descParts] = body.split('|').map(s => s.trim())
      const code = String(codeRaw || '').toLowerCase()
      const price = Number(String(priceRaw || '').replace(/[.,\s]/g, ''))
      if (!/^[a-z0-9-]{1,12}$/.test(code) || !name || !Number.isInteger(price)) {
          return reply(`Format: ${p}addproduk kode|nama|harga|deskripsi\nContoh: ${p}addproduk netflix|Netflix 1 Bulan|25000|Akun sharing 1 profil\n\nKode: huruf kecil/angka/-, maks 12 karakter.`)
      }
      if (price < MIN_PRICE) return reply(`Harga minimal ${rp(MIN_PRICE)}.`)
      if (d.products[code]) return reply(`Kode "${code}" sudah dipakai. Ubah produknya dengan ${p}editproduk.`)
      d.products[code] = { code, name, price, desc: descParts.join('|').trim(), stock: null, createdAt: Date.now() }
      saveDB(global.db)
      return reply(`✅ Produk ditambahkan.\n\n🔖 ${code} — ${name}\n💰 ${rp(price)}\n\nIsi stok (opsional, untuk pengiriman otomatis):\n${p}addstok ${code} <item>`)
  }

  handler.command = ['addproduk']
  handler.tags = ['store']
  handler.help = ['addproduk']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/addproduk", feature)

let handler = (m, ctx) => rbRun("store/addproduk", m, ctx)

handler.command = ['addproduk']
handler.help = ['addproduk']
handler.tags = ['store']
handler.owner = true

export default handler
