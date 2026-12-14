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
import { getDB, expireOrders } from '../../lib/features/store/shop/shop.js'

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
      const lines = body.split('\n')
      const first = (lines.shift() || '').trim()
      const code = (first.split(/\s+/)[0] || '').toLowerCase()
      const rest = first.slice(code.length).trim()
      const pr = d.products[code]
      if (!pr) return reply(`Format: ${p}addstok kode <item>\nUntuk banyak item, taruh satu item per baris:\n${p}addstok netflix\nakun1@mail.com|pass1\nakun2@mail.com|pass2`)
      const items = [rest, ...lines].map(s => s.trim()).filter(Boolean)
      if (!items.length) return reply('Itemnya kosong. Tulis item di baris berikutnya (satu item per baris).')
      if (!Array.isArray(pr.stock)) pr.stock = []
      pr.stock.push(...items)
      saveDB(global.db)
      return reply(`✅ ${items.length} item ditambahkan ke ${pr.code}.\nTotal stok: ${pr.stock.length}`)
  }

  handler.command = ['addstok']
  handler.tags = ['store']
  handler.help = ['addstok']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/addstok", feature)

let handler = (m, ctx) => rbRun("store/addstok", m, ctx)

handler.command = ['addstok']
handler.help = ['addstok']
handler.tags = ['store']
handler.owner = true

export default handler
