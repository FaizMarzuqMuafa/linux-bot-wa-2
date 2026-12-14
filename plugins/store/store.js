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
import { autoSeed } from '../../lib/features/store/shop/catalog.js'
import { menuView } from '../../lib/features/store/shop/store-menu.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const d = storeDB()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      autoSeed()
      return send(menuView(p, isOwner))
  }

  handler.command = ['store']
  handler.tags = ['store']
  handler.help = ['store']

  handler.native = true
  return handler
}

rbRegister("store/store", feature)

let handler = (m, ctx) => rbRun("store/store", m, ctx)

handler.command = ['store']
handler.help = ['store']
handler.tags = ['store']

export default handler
