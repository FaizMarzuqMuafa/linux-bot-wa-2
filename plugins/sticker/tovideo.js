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
import { wrapClassic, oneCommand } from '../../lib/core/plugin-engine.js'
import { webp2mp4, ffmpeg } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const _tovideo = (() => {
  let handler = async (m, { conn, usedPrefix, command }) => {
      if (!m.quoted) throw `🎬 *KE VIDEO*\n\nMengubah sticker animasi atau audio jadi video.\n\n*COMMAND:*\n- \`${usedPrefix}tovideo\` — Sticker/audio ke video.\n\n*PENGGUNAAN:*\nReply sticker atau audio dengan \`${usedPrefix}tovideo\``
      let mime = m.quoted.mimetype || ''
      if (!/webp|audio/.test(mime)) throw `🎬 *KE VIDEO*\n\nMengubah sticker animasi atau audio jadi video.\n\n*COMMAND:*\n- \`${usedPrefix}tovideo\` — Sticker/audio ke video.\n\n*PENGGUNAAN:*\nReply sticker atau audio dengan \`${usedPrefix}tovideo\``
      let media = await m.quoted.download()
      let out = Buffer.alloc(0)
      if (/webp/.test(mime)) {
          out = await webp2mp4(media)
      } else if (/audio/.test(mime)) {
          out = await ffmpeg(media, [
              '-filter_complex', 'color',
              '-pix_fmt', 'yuv420p',
              '-crf', '51',
              '-c:a', 'copy',
              '-shortest'
          ], 'mp3', 'mp4')
      }
      await conn.sendFile(m.chat, out, 'out.mp4', '*DONE*', m, 0, { thumbnail: out })
  }

  handler.help = ['tovideo']
  handler.tags = ['sticker']

  handler.command = ['tovideo']
  handler.register = true
  handler.limit = 2

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _tovideo.tags = ['sticker']


  const rbPlugin = oneCommand(_tovideo, 'tovideo')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("sticker/tovideo", feature)

let handler = (m, ctx) => rbRun("sticker/tovideo", m, ctx)

handler.command = ['tovideo']
handler.help = ['tovideo']
handler.tags = ['sticker']

export default handler
