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
import { webScreenshot, webRecord } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, reply, prefix, command }) => {
      if (!text) {
          return reply(`乂 *SSWEB / RECORD WEB*

📌 Screenshot:
${prefix}${command} https://github.com

🎥 Record video:
${prefix}${command} video https://github.com

⚙️ Opsi:
desktop_fhd / desktop / tablet / mobile

Contoh:
${prefix}${command} video https://github.com desktop_fhd 8000`)
      }

      try {
          const args = text.trim().split(/\s+/)
          const mode = args[0]?.toLowerCase() === 'video' ? 'video' : 'image'
          if (mode === 'video') args.shift()

          let url = args[0]
          const device = args[1] || 'desktop_fhd'
          const duration = Number(args[2]) || 8000

          if (!url) return reply('Masukkan URL website-nya.')
          if (!/^https?:\/\//i.test(url)) url = 'https://' + url

          await reply(mode === 'video' ? '⏳ Lagi record website jadi video...' : '⏳ Lagi screenshot website...')

          if (mode === 'video') {
              const videoUrl = await webRecord(url, device, duration)
              return sock.sendMessage(m.chat, {
                  video: { url: videoUrl },
                  mimetype: 'video/mp4',
                  caption: `乂 *WEB RECORD*\n\n🌐 URL: ${url}\n📱 Device: ${device}\n⏱️ Duration: ${duration}ms`
              }, { quoted: m })
          }

          const imageUrl = await webScreenshot(url, device)
          return sock.sendMessage(m.chat, {
              image: { url: imageUrl },
              caption: `乂 *SS WEB*\n\n🌐 URL: ${url}\n📱 Device: ${device}`
          }, { quoted: m })
      } catch (e) {
          reply(e.friendly ? e.message : `Error: ${e.message}`)
      }
  }

  handler.command = ['ssweb']
  handler.help = ['ssweb']
  handler.tags = ['tools']

  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("tools/ssweb", feature)

let handler = (m, ctx) => rbRun("tools/ssweb", m, ctx)

handler.command = ['ssweb']
handler.help = ['ssweb']
handler.tags = ['tools']
handler.limit = true

export default handler
