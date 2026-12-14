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
import { storeReply, quick, sendBtn, storeDB } from '../../lib/features/store/merchant/merchant.js'
import { seedProducts, autoSeed } from '../../lib/features/store/shop/catalog.js'
import { homeBtn } from '../../lib/features/store/shop/store-menu.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const d = storeDB()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      autoSeed()
      const n = seedProducts()
      return send({
          text: n ? `✅ ${n} produk contoh ditambahkan.\n\nHarga dan deskripsi bisa diubah dengan ${p}editproduk. Atur pengiriman otomatis dengan ${p}setkirim.` : (global.toko?.products && Object.keys(global.toko?.products).length ? 'Katalog sudah diatur lewat config.js (global.toko?.products), jadi produk contoh tidak ditambahkan. Ubah produk di config.js.' : 'Semua produk contoh sudah ada di katalog.'),
          buttons: [quick('📖 Panduan Owner', `${p}tokopanduan`), homeBtn(p)]
      })
  }

  handler.command = ['isitoko']
  handler.tags = ['store']
  handler.help = ['isitoko']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/isitoko", feature)

let handler = (m, ctx) => rbRun("store/isitoko", m, ctx)

handler.command = ['isitoko']
handler.help = ['isitoko']
handler.tags = ['store']
handler.owner = true

export default handler
