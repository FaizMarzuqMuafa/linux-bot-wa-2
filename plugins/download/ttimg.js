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
import { wrapClassic, oneCommand, sendAlbum } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _ttimg = (() => {

  async function getSlide(url) {
    const res = await fetch(`https://www.tikwm.com/api/?url=${url}&hd=1`)
    const json = await res.json()
    return json?.data
  }

  let handler = async (m, { text, usedPrefix, command, conn }) => {
    if (!text) {
      return m.reply(`🖼️ *TIKTOK FOTO*\n\nDownload foto/slide TikTok.\n\n*COMMAND:*\n- \`${usedPrefix}ttimg\` — Download foto/slide TikTok.\n\n*PENGGUNAAN:*\n\`${usedPrefix}ttimg <url>\``)
    }

    await m.react('✨')

    try {
      const regex = /(https:\/\/(vt|vm)\.tiktok\.com\/[^\s]+|https:\/\/www\.tiktok\.com\/@[\w.-]+\/video\/\d+)/
      const url = text.match(regex)?.[0]

      if (!url) return m.reply('❌ Link TikTok tidak valid.')

      const data = await getSlide(url)
      if (!data) return m.reply('❌ Gagal mengambil data.')

      const images = data.images || []
      if (!images.length) return m.reply('❌ Post ini bukan slideshow foto.')

      const link = `https://www.tiktok.com/@${data.author.unique_id || 'user'}/video/${data.video_id}`
      const caption =
  `*TIKTOK PHOTO*

Judul: ${data.title || '-'}
Uploader: ${data.author.nickname}
Total: ${images.length}
Link: ${link}`

      const slides = images.slice(0, 6)
      await sendAlbum(conn, m.chat, slides.map((url, i) => ({ type: 'image', url, caption: i === 0 ? caption : '' })), { quoted: m })
    } catch (e) {
      console.error(e)
      m.reply('❌ Gagal mengambil slide.')
    }
  }

  handler.help = ['ttimg', 'tiktokimg']
  handler.tags = ['download']
  handler.command = ['ttimg']
  handler.limit = true
  handler.register = true

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _ttimg.tags = ['download']


  const rbPlugin = oneCommand(_ttimg, 'ttimg')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/ttimg", feature)

let handler = (m, ctx) => rbRun("download/ttimg", m, ctx)

handler.command = ['ttimg']
handler.help = ['ttimg']
handler.tags = ['download']

export default handler
