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
import { storeReply, cfg, STATUS, rp, quick, sendBtn, storeDB } from '../../lib/features/store/merchant/merchant.js'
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
      const mine = entriesOf(buyer).sort((a, b) => b.o.createdAt - a.o.createdAt).slice(0, 10)
      return send({
          text: mine.length
              ? `🍧 *Riwayat kamu*\n\n${mine.map(e => `${e.emoji} *${e.o.id}* — ${e.label}\n   ${rp(e.o.total)}  |  ${STATUS[e.o.status] || e.o.status}`).join('\n\n')}`
              : 'Kamu belum punya riwayat pembelian.',
          buttons: [quick('Katalog Produk', `${p}order`), quick('🧾 Cek Order', `${p}cekorder`), homeBtn(p)]
      })
  }

  handler.command = ['riwayatorder']
  handler.tags = ['store']
  handler.help = ['riwayatorder']

  handler.native = true
  return handler
}

rbRegister("store/riwayatorder", feature)

let handler = (m, ctx) => rbRun("store/riwayatorder", m, ctx)

handler.command = ['riwayatorder']
handler.help = ['riwayatorder']
handler.tags = ['store']

export default handler
