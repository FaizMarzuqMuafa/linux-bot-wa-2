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
import { storeReply, sendBtn, storeDB } from '../../lib/features/store/merchant/merchant.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const d = storeDB()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      autoSeed()
      const at = body.indexOf('|')
      const code = (at < 0 ? body : body.slice(0, at)).trim().toLowerCase()
      const value = at < 0 ? '' : body.slice(at + 1).trim()
      const pr = d.products[code]
      if (!pr || !value) {
          return reply(`Format: ${p}setkirim kode|link atau teks\nContoh: ${p}setkirim sc-kaguya|https://drive.google.com/...\n\nIsi ini dikirim otomatis ke pembeli begitu lunas. Hapus dengan ${p}setkirim ${code || 'kode'}|-`)
      }
      if (value === '-') {
          delete pr.deliver
          saveDB(global.db)
          return reply(`🗑️ Pengiriman otomatis ${pr.code} dihapus (kembali diproses manual).`)
      }
      pr.deliver = value
      saveDB(global.db)
      return reply(`✅ Pengiriman otomatis ${pr.code} diatur.\nPembeli akan menerima isi ini begitu pembayaran lunas.${Array.isArray(pr.stock) ? '\n\n⚠️ Produk ini punya stok, jadi yang dikirim item dari stok, bukan isi ini.' : ''}`)
  }

  handler.command = ['setkirim']
  handler.tags = ['store']
  handler.help = ['setkirim']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("store/setkirim", feature)

let handler = (m, ctx) => rbRun("store/setkirim", m, ctx)

handler.command = ['setkirim']
handler.help = ['setkirim']
handler.tags = ['store']
handler.owner = true

export default handler
