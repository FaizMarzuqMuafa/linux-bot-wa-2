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
import sharp from 'sharp'

const feature = async ({ rbG, rbLib }) => {
  const _toimg = (() => {
  let handler = async (m, { conn, usedPrefix, command }) => {
    if (!m.quoted) {
      return m.reply(`🖼️ *STICKER KE GAMBAR*\n\nMengubah sticker jadi gambar.\n\n*COMMAND:*\n- \`${usedPrefix}toimg\` — Sticker ke gambar.\n\n*PENGGUNAAN:*\nReply sticker dengan \`${usedPrefix}toimg\``)
    }

    let q = m.quoted
    let mime = q.mimetype || ''

    if (!/image\/webp/.test(mime)) {
      return m.reply('Itu bukan sticker')
    }

    try {
      let media = await q.download()

      let img = await sharp(media)
        .png({ quality: 100 })
        .toBuffer()

      await conn.sendFile(
        m.chat,
        img,
        'image.png',
        null,
        m
      )
    } catch (e) {
      console.error(e)
      m.reply('Gagal convert sticker ke image')
    }
  }

  handler.help = ['toimg']
  handler.tags = ['sticker']
  handler.command = ['toimg']
  handler.register = true
  handler.limit = true

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _toimg.tags = ['sticker']


  const rbPlugin = oneCommand(_toimg, 'toimg')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("sticker/toimg", feature)

let handler = (m, ctx) => rbRun("sticker/toimg", m, ctx)

handler.command = ['toimg']
handler.help = ['toimg']
handler.tags = ['sticker']

export default handler
