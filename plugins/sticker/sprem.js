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
import { sendPremiumSticker } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, jid, reply }) => {
      const q = m.quoted
      if (q?.mtype !== 'stickerMessage') return reply(`✨ *STICKER PREMIUM*\n\nKirim ulang sticker WEBP sebagai sticker premium.\n\n*COMMAND:*\n- \`${m.prefix || '.'}sprem\` — Sticker premium.\n\n*PENGGUNAAN:*\nReply sticker WEBP biasa dengan \`${m.prefix || '.'}sprem\``)
      if (q.mimetype !== 'image/webp') return reply('Ini bukan sticker WEBP biasa. Untuk lottie/application/was beda cara.')

      try {
          const buffer = await q.download()
          await sendPremiumSticker(sock, jid, buffer, { isAnimated: q.isAnimated, quoted: m })
      } catch (e) {
          console.error('[SPREM]', e)
          reply('Gagal inject atribut sticker. Cek console.')
      }
  }

  handler.command = ['sprem']
  handler.help = ['sprem']
  handler.tags = ['sticker']

  handler.native = true
  return handler
}

rbRegister("sticker/sprem", feature)

let handler = (m, ctx) => rbRun("sticker/sprem", m, ctx)

handler.command = ['sprem']
handler.help = ['sprem']
handler.tags = ['sticker']

export default handler
