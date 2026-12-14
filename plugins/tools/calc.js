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

const feature = async ({ rbG, rbLib }) => {
  const handler = async (m, { text }) => {
    if (!text) {
      return m.reply(
        `🧮 *KALKULATOR PINTAR ${global.namebot}*\n\n` +
        `Contoh penggunaan:\n` +
        `• *.calc 50 * 20*\n` +
        `• *.calc 1000 / 4 + 150*\n` +
        `• *.kalkulator (25 + 75) * 5*`
      )
    }

    const clean = text.replace(/[^0-9+\-*/().\s]/g, '')
    if (!clean.trim()) return m.reply('❌ Format perhitungan matematika tidak valid!')

    try {
      const result = Function(`'use strict'; return (${clean})`)()
      await m.reply(
        `╭─── ୨୧ KALKULATOR ୨୧ ───╮\n` +
        `│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა hasil hitung!\n` +
        `╰─────────────────────────╯\n\n` +
        `୨ৎ Soal  : *${clean.trim()}*\n` +
        `୨ৎ Hasil : *${result.toLocaleString('id-ID')}*`
      )
    } catch {
      await m.reply('❌ Gagal menghitung ekspresi matematika tersebut!')
    }
  }

  handler.help = ['calc <ekspresi>', 'kalkulator <ekspresi>']
  handler.tags = ['tools']
  handler.command = ['calc']
  return handler
}

rbRegister("tools/calc", feature)

let handler = (m, ctx) => rbRun("tools/calc", m, ctx)

handler.command = ['calc']
handler.help = ["calc <ekspresi>", "kalkulator <ekspresi>"]
handler.tags = ['tools']

export default handler
