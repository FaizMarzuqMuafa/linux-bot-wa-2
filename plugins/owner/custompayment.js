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
  let handler = async (m, { text, prefix, reply }) => {
      const set = ownerSet()
      const value = String(text || '').trim()
      if (!value) return reply(`*▢ TEKS PEMBAYARAN*\n${set.paymentText ? set.paymentText : '(belum diatur, memakai bawaan)'}\n\n${prefix}custompayment <teks>\n${prefix}custompayment reset`)
      if (/^reset$/i.test(value)) {
          delete set.paymentText
          commit()
          return reply('･ﾟ✦ Teks pembayaran dikembalikan ke bawaan.')
      }
      set.paymentText = value
      commit()
      return reply('･ﾟ✦ Teks pembayaran disimpan. Cek dengan command payment.')
  }

  handler.command = ['custompayment', 'setpayment', 'setpaytext']
  handler.help = ['custompayment <teks>', 'custompayment reset']
  handler.tags = ['owner']
  handler.owner = true
  handler.native = true
  return handler
}

rbRegister("owner/custompayment", feature)

let handler = (m, ctx) => rbRun("owner/custompayment", m, ctx)

handler.command = ['custompayment', 'setpayment', 'setpaytext']
handler.help = ['custompayment <teks>', 'custompayment reset']
handler.tags = ['owner']
handler.owner = true

export default handler
