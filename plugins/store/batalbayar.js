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
import { storeReply, cfg, quick, sendBtn, storeDB } from '../../lib/features/store/merchant/merchant.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { homeBtn, entriesOf } from '../../lib/features/store/shop/order.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const c = cfg()
      const d = storeDB()
      autoSeed()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      const buyer = await toPN(sock, m.sender)
      const pending = entriesOf(buyer).filter(e => e.o.gw && e.o.status === 'pending')
      if (!pending.length) return send({ text: 'Tidak ada order otomatis yang bisa dibatalkan.', buttons: [homeBtn(p)] })
      for (const e of pending) e.o.status = 'cancelled'
      saveDB(global.db)
      return send({
          text: `🚫 Dibatalkan: ${pending.map(e => `${e.emoji} *${e.o.id}*`).join(', ')}\nJangan bayar QR yang sudah dikirim ya.`,
          buttons: [quick('Katalog Produk', `${p}order`), homeBtn(p)]
      })
  }

  handler.command = ['batalbayar']
  handler.tags = ['store']
  handler.help = ['batalbayar']

  handler.native = true
  return handler
}

rbRegister("store/batalbayar", feature)

let handler = (m, ctx) => rbRun("store/batalbayar", m, ctx)

handler.command = ['batalbayar']
handler.help = ['batalbayar']
handler.tags = ['store']

export default handler
