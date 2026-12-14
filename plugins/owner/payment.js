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
import { ownerSet, commit, onOff, stateLabel, fmtSpan } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { reply }) => {
      const store = global.toko?.gateway?.storeName || global.namebot
      const custom = ownerSet().paymentText
      const body = custom || `Pembayaran ke *${store}*\nKetik donasi atau order lewat menu store untuk mendapat QRIS dan nominal yang tepat.`
      return reply(`💳 *PEMBAYARAN*\n\n${body}\n\nKirim bukti transfer ke owner: wa.me/${global.owners?.[0] || ''}`)
  }

  handler.command = ['payment', 'pay', 'qris']
  handler.help = ['payment']
  handler.tags = ['store']
  
  handler.native = true
  return handler
}

rbRegister("owner/payment", feature)

let handler = (m, ctx) => rbRun("owner/payment", m, ctx)

handler.command = ['payment', 'pay', 'qris']
handler.help = ['payment']
handler.tags = ['store']

export default handler
