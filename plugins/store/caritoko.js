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
import { storeReply, rp, pick, row, sendBtn, storeDB, available, stockLabel } from '../../lib/features/store/merchant/merchant.js'
import { CATS, catKey, catOf, autoSeed } from '../../lib/features/store/shop/catalog.js'
import { PICKER_MAX, homeBtn } from '../../lib/features/store/shop/store-menu.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const d = storeDB()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      autoSeed()
      if (!body) return reply(`Format: ${p}caritoko <kata kunci>\nContoh: ${p}caritoko script`)
      const q = body.toLowerCase()
      const found = Object.values(d.products).filter(pr =>
          [pr.code, pr.name, pr.desc, CATS[catKey(pr)].name].some(v => String(v || '').toLowerCase().includes(q)))
      if (!found.length) return send({ text: `Tidak ada produk untuk "${body}".`, buttons: [homeBtn(p)] })
      const ready = found.filter(pr => available(pr) > 0)
      return send({
          text:
              `*HASIL PENCARIAN "${body}"* (${found.length})\n\n` +
              found.slice(0, 15).map(pr => `${catOf(pr).emoji} *${pr.name}*\n   💰 ${rp(pr.price)}  |  📦 ${stockLabel(pr)}`).join('\n\n'),
          buttons: [
              ...(ready.length ? [pick('🍰 Pilih Produk', [{ title: 'Hasil pencarian', rows: ready.slice(0, PICKER_MAX).map(pr => row(`${catOf(pr).emoji} ${pr.name}`.slice(0, 24), `${p}order ${pr.code}`, `${rp(pr.price)} • stok ${stockLabel(pr)}`)) }])] : []),
              homeBtn(p)
          ]
      })
  }

  handler.command = ['caritoko']
  handler.tags = ['store']
  handler.help = ['caritoko']

  handler.native = true
  return handler
}

rbRegister("store/caritoko", feature)

let handler = (m, ctx) => rbRun("store/caritoko", m, ctx)

handler.command = ['caritoko']
handler.help = ['caritoko']
handler.tags = ['store']

export default handler
