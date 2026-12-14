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
import { storeReply, sendBtn, storeDB } from '../../lib/features/store/merchant/merchant.js'
import { CATS, productsOf, autoSeed } from '../../lib/features/store/shop/catalog.js'
import { homeBtn, categoryView } from '../../lib/features/store/shop/store-menu.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const d = storeDB()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      autoSeed()
      const key = body.toLowerCase()
      if (!CATS[key]) {
          return send({
              text: `Kategori tidak dikenal.\n\n${Object.entries(CATS).map(([k, c]) => `${c.emoji} ${k} — ${c.name}`).join('\n')}`,
              buttons: [homeBtn(p)]
          })
      }
      if (!productsOf(key).length) return send({ text: `${CATS[key].emoji} Kategori *${CATS[key].name}* masih kosong.`, buttons: [homeBtn(p)] })
      return send(categoryView(p, key))
  }

  handler.command = ['kategori']
  handler.tags = ['store']
  handler.help = ['kategori']

  handler.native = true
  return handler
}

rbRegister("store/kategori", feature)

let handler = (m, ctx) => rbRun("store/kategori", m, ctx)

handler.command = ['kategori']
handler.help = ['kategori']
handler.tags = ['store']

export default handler
