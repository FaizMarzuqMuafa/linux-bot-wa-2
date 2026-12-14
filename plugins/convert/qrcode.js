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


const feature = async ({ rbG, rbLib }) => {  let handler = async (m, { sock, text, reply, example }) => {
      if (!text) return example('<teks>')

      try {
          await sock.sendMessage(m.chat, {
              image: { url: `https://quickchart.io/qr?text=${encodeURIComponent(text)}` },
              caption: '¯\\_(ツ)_/¯'
          }, { quoted: m })
      } catch (e) {
          reply('Gagal membuat QR code.')
      }
  }

  handler.command = ['qrcode']
  handler.help = ['qrcode']
  handler.tags = ['convert']

  handler.native = true
  return handler
}

rbRegister("convert/qrcode", feature)

let handler = (m, ctx) => rbRun("convert/qrcode", m, ctx)

handler.command = ['qrcode']
handler.help = ['qrcode']
handler.tags = ['convert']

export default handler
