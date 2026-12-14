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
  const gombals = [
    'Kamu punya peta nggak? Soalnya aku tersesat di dalam matamu yang indah itu. ♡',
    'Kamu itu mirip kopi deh, bikin melek dan candu terus setiap hari! (˶ᵔ ᵕ ᵔ˶)',
    'Rumah apa yang paling bikin bahagia? Rumah tangga kita berdua nanti!',
    'Jangan sering senyum dong, kasihan gula di dapur minder lihat manisnya kamu~'
  ]
  const handler = async (m) => {
    const g = gombals[Math.floor(Math.random() * gombals.length)]
    await m.reply(`╭─── ୨୧ GOMBALAN MANIS ୨୧ ───╮\n│ ૮₍˶ᵔ ᵕ ᵔ˶₎ა buat kamu!\n╰────────────────────────────╯\n\n${g}`)
  }
  handler.help = ['gombalan']
  handler.tags = ['fun']
  handler.command = ['gombalan']
  return handler
}

rbRegister("fun/gombalan", feature)

let handler = (m, ctx) => rbRun("fun/gombalan", m, ctx)

handler.command = ['gombalan']
handler.help = ["gombalan"]
handler.tags = ['fun']

export default handler
