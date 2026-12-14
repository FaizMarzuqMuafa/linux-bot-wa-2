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
import { storeReply, cfg, STATUS, rp, quick, sendBtn, pollNow, storeDB } from '../../lib/features/store/merchant/merchant.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { homeBtn, KINDS, entriesOf, findEntry, parseOrderId } from '../../lib/features/store/shop/order.js'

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
      const id = parseOrderId(body)
      const entry = id
          ? findEntry(id)
          : entriesOf(buyer).sort((a, b) => b.o.createdAt - a.o.createdAt)[0]
      if (!entry || (!isOwner && entry.o.buyer !== buyer)) {
          return send({ text: 'Kamu belum punya order.', buttons: [quick('Katalog Produk', `${p}order`), homeBtn(p)] })
      }
      const { kind, o } = entry
      if (o.status === 'done') {
          return send({ text: `✅ ${entry.emoji} *${o.id}* sudah lunas dan selesai.`, buttons: [quick('📜 Riwayat', `${p}riwayatorder`), homeBtn(p)] })
      }
      if (!o.gw || !['pending', 'waiting', 'expired'].includes(o.status)) {
          return send({ text: `${entry.emoji} *${o.id}* berstatus: ${STATUS[o.status] || o.status}.`, buttons: [quick('🍰 Katalog Produk', `${p}order`), homeBtn(p)] })
      }
      await pollNow()
      if (KINDS[kind].get()[o.id]?.status === 'done') return
      return send({
          text: `⏳ Pembayaran ${entry.emoji} *${o.id}* (${rp(o.total)}) belum terdeteksi.\nSistem mengecek otomatis tiap ${c.pollSec} detik, tunggu sebentar setelah membayar.`,
          buttons: [quick('🔄 Cek Lagi', `${p}cekorder ${o.id}`), quick('🚫 Batalkan Order', `${p}batalbayar`), homeBtn(p)]
      })
  }

  handler.command = ['cekorder']
  handler.tags = ['store']
  handler.help = ['cekorder']

  handler.native = true
  return handler
}

rbRegister("store/cekorder", feature)

let handler = (m, ctx) => rbRun("store/cekorder", m, ctx)

handler.command = ['cekorder']
handler.help = ['cekorder']
handler.tags = ['store']

export default handler
