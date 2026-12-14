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
import { pickMedia, reactTo } from '../../lib/utils/file.js'
import { popcatBlur } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, reply, prefix, command }) => {
      try {
          await reactTo(sock, m, '🌫️')

          const media = pickMedia(m)
          if (!media || !/image/.test(media.mime)) {
              return reply(`Reply/kirim gambar dengan caption\n\nContoh:\n${prefix}${command}`)
          }

          const url = await popcatBlur(await media.download())
          await sock.sendMessage(m.chat, { image: { url }, caption: '🌫️ Blur done' }, { quoted: m })
      } catch (e) {
          console.error(e)
          reply('❌ Error bang')
      }
  }

  handler.command = ['blur']
  handler.help = ['blur']
  handler.tags = ['convert']

  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("convert/blur", feature)

let handler = (m, ctx) => rbRun("convert/blur", m, ctx)

handler.command = ['blur']
handler.help = ['blur']
handler.tags = ['convert']
handler.limit = true

export default handler
