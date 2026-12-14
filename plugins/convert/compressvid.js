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
import { pickMedia } from '../../lib/utils/file.js'
import { compressMedia } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, reply, prefix, command }) => {
      const media = pickMedia(m)
      if (!media?.mime) return reply(`Reply media + mode:\n\n${prefix}${command} auto|hd|ultra`)

      const mode = (text || 'auto').toLowerCase()

      try {
          const result = await compressMedia(await media.download(), media.mime, mode)
          const caption = `✅ Selesai (Mode: ${mode.toUpperCase()})`

          if (result.type === 'image') {
              await sock.sendMessage(m.chat, { image: result.buffer, caption }, { quoted: m })
          } else {
              await sock.sendMessage(m.chat, { video: result.buffer, mimetype: result.mimetype, fileName: result.fileName, caption }, { quoted: m })
          }
      } catch (e) {
          console.error(e)
          reply('❌ Error: ' + (e.message || e))
      }
  }

  handler.command = ['compressvid']
  handler.help = ['compressvid']
  handler.tags = ['convert']

  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("convert/compressvid", feature)

let handler = (m, ctx) => rbRun("convert/compressvid", m, ctx)

handler.command = ['compressvid']
handler.help = ['compressvid']
handler.tags = ['convert']
handler.limit = true

export default handler
