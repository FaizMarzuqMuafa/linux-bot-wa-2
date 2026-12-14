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
  const handler = async (m, { text, participants }) => {
    if (!text) return m.reply('૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა Tanya siapakah apa? Contoh: *.siapakah yang paling imut?*')
    let member = participants ? participants.map(u => u.id) : []
    let picked = member.length > 0 ? member[Math.floor(Math.random() * member.length)] : m.sender
    const num = picked.replace(/[^0-9]/g, '')
    await m.reply(`╭─── ୨୧ SIAPAKAH ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა tebak siapa!\n╰─────────────────────╯\n\n୨ৎ Pertanyaan: ${text}\n୨ৎ Yang paling cocok: *@${num}* ૮₍ ˶ᵔ ᵕ ᵔ˶ ₎ა♡`, null, { mentions: [picked] })
  }
  handler.help = ['siapakah <pertanyaan>']
  handler.tags = ['fun']
  handler.command = ['siapakah']
  return handler
}

rbRegister("fun/siapakah", feature)

let handler = (m, ctx) => rbRun("fun/siapakah", m, ctx)

handler.command = ['siapakah']
handler.help = ["siapakah <pertanyaan>"]
handler.tags = ['fun']

export default handler
