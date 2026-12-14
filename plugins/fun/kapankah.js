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
    if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Tanya kapankah apa manis? Contoh: *.kapankah aku kaya?*')
    const num = Math.floor(Math.random() * 50) + 1
    const units = ['detik lagi', 'menit lagi', 'jam lagi', 'hari lagi', 'minggu lagi', 'bulan lagi', 'tahun lagi', 'abad lagi']
    const unit = units[Math.floor(Math.random() * units.length)]
    await m.reply(`╭─── ୨୧ KAPANKAH ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა tanya ${global.namebot}!\n╰─────────────────────╯\n\n୨ৎ Pertanyaan: ${text}\n୨ৎ Jawaban: *${num} ${unit}*`)
  }
  handler.help = ['kapankah <pertanyaan>']
  handler.tags = ['fun']
  handler.command = ['kapankah']
  return handler
}

rbRegister("fun/kapankah", feature)

let handler = (m, ctx) => rbRun("fun/kapankah", m, ctx)

handler.command = ['kapankah']
handler.help = ["kapankah <pertanyaan>"]
handler.tags = ['fun']

export default handler
