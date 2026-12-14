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
import { pickImage } from '../../lib/utils/file.js'
import { compressImageSmall } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, reply, prefix, command }) => {
      const image = pickImage(m)
      if (!image) return reply(`Reply atau kirim gambar dengan caption ${prefix}${command}.`)

      try {
          const media = await image.download()
          const result = await compressImageSmall(media)

          await sock.sendMessage(m.chat, {
              image: result,
              caption: `Compressed\nBefore: ${(media.length / 1024).toFixed(1)} KB\nAfter: ${(result.length / 1024).toFixed(1)} KB`
          }, { quoted: m })
      } catch (e) {
          console.error(e)
          reply('❌ Gagal mengompres gambar.')
      }
  }

  handler.command = ['compress']
  handler.help = ['compress']
  handler.tags = ['convert']

  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("convert/compress", feature)

let handler = (m, ctx) => rbRun("convert/compress", m, ctx)

handler.command = ['compress']
handler.help = ['compress']
handler.tags = ['convert']
handler.limit = true

export default handler
