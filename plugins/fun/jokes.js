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
  const jokes = [
    'Kenapa superman bajunya ketat?\nKarena kalau longgar namanya super jumbo! 🦸‍♂️',
    'Ikan apa yang matanya banyak?\nIkan teri sekilo! 🐟',
    'Bebek apa yang jalannya muter ke kiri terus?\nBebek dikunci stang! 🦆',
    'Minyak apa yang bikin mabuk?\nMinyaksikan senyum manismu! (˶ᵔ ᵕ ᵔ˶)'
  ]
  const handler = async (m) => {
    const j = jokes[Math.floor(Math.random() * jokes.length)]
    await m.reply(`╭─── ୨୧ JOKES BAPAK-BAPAK ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა ketawa dulu yuk!\n╰──────────────────────────────╯\n\n${j}`)
  }
  handler.help = ['jokes']
  handler.tags = ['fun']
  handler.command = ['jokes']
  return handler
}

rbRegister("fun/jokes", feature)

let handler = (m, ctx) => rbRun("fun/jokes", m, ctx)

handler.command = ['jokes']
handler.help = ["jokes"]
handler.tags = ['fun']

export default handler
