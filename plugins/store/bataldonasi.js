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
import { storeReply, cfg, quick, sendBtn, merchantDB } from '../../lib/features/store/merchant/merchant.js'
import { toPN } from '../../lib/core/plugin-engine.js'
import { homeBtn, donations } from '../../lib/features/store/payment/donate.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, command, prefix, isOwner, reply: baseReply }) => {
      const reply = storeReply(sock, m, baseReply)
      const p = prefix || '.'
      const body = (text || '').trim()
      const c = cfg()
      const db = merchantDB()
      const send = (o) => sendBtn(sock, m.chat, o, m)
      const buyer = await toPN(sock, m.sender)
      const don = donations().find(d => d.buyer === buyer && d.status === 'pending')
      if (!don) return send({ text: 'Tidak ada donasi yang bisa dibatalkan.', buttons: [quick('💝 Donasi', `${p}donasi`)] })
      don.status = 'cancelled'
      saveDB(global.db)
      return send({ text: `🚫 Donasi *${don.id}* dibatalkan.\nJangan bayar QR yang sudah dikirim ya.`, buttons: [quick('💝 Donasi', `${p}donasi`), homeBtn(p)] })
  }

  handler.command = ['bataldonasi']
  handler.tags = ['store']
  handler.help = ['bataldonasi']

  handler.native = true
  return handler
}

rbRegister("store/bataldonasi", feature)

let handler = (m, ctx) => rbRun("store/bataldonasi", m, ctx)

handler.command = ['bataldonasi']
handler.help = ['bataldonasi']
handler.tags = ['store']

export default handler
