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
import fetch from 'node-fetch'

const feature = async ({ rbG, rbLib }) => {
  const _douyin = (() => {

  let handler = async (m, { conn, args }) => {
    if (!args[0]) {
      return m.reply(`🎵 *DOUYIN V2*\n\nDownload video Douyin versi 2.\n\n*COMMAND:*\n- \`${m.prefix || '.'}douyin2\` — Download video Douyin versi 2.\n\n*PENGGUNAAN:*\n\`${m.prefix || '.'}douyin2 <link>\``)
    }

    try {
      let url = encodeURIComponent(args[0])
      let api = `https://api-faa.my.id/faa/douyin-down?url=${url}`

      let res = await fetch(api)
      let json = await res.json()

      if (!json.status || !json.result) {
        throw 'Gagal mengambil data Douyin'
      }

      let data = json.result
      let title = data.title || '-'
      let thumbnail = data.thumbnail
      let medias = data.medias || []

      let video = medias.find(v => v.type === 'video')

      if (!video?.url) {
        return m.reply('Video tidak ditemukan')
      }

      let caption = `
*DOUYIN DOWNLOADER*

📌 *Judul:* ${title}
`.trim()

      let thumbBuffer = null
      if (thumbnail) {
        let t = await fetch(thumbnail)
        thumbBuffer = await t.buffer()
      }

      await conn.sendMessage(m.chat, {
        video: { url: video.url },
        caption,
        jpegThumbnail: thumbBuffer
      }, { quoted: m })
    } catch (e) {
      console.error(e)
      m.reply('Terjadi kesalahan saat mengambil video')
    }
  }

  handler.help = ['douyin <url>']
  handler.tags = ['download']
  handler.command = ['douyin']
  handler.limit = true

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _douyin.tags = ['download']


  const rbPlugin = oneCommand(_douyin, 'douyin2', { subs: false, as: 'douyin' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/douyin2", feature)

let handler = (m, ctx) => rbRun("download/douyin2", m, ctx)

handler.command = ['douyin2']
handler.help = ['douyin2']
handler.tags = ['download']
handler.as = 'douyin'

export default handler
