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
import yts from 'yt-search'
import { wrapClassic, oneCommand } from '../../lib/core/plugin-engine.js'
import fetch from 'node-fetch'
import { safeJson } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _ytv = (() => {
  let handler = async (m, { conn, text }) => {
     if (!text) throw `🎬 *PLAY VIDEO*\n\nCari dan unduh video YouTube.\n\n*COMMAND:*\n- \`.playvid\` — Cari & download video.\n\n*PENGGUNAAN:*\n\`.playvid <judul>|<resolusi>\`\nContoh: \`.playvid dj remix|360\` (default 360)`

     await m.reply(global.wait)

     let [query, resolusi] = text.split('|')
     resolusi = resolusi || '360'

     let url = query

     if (!/^https?:\/\//.test(query)) {
        let search = await yts(query)
        let vid = search.videos[0]
        if (!vid) throw 'Video tidak ditemukan'
        url = vid.url
     }

     let api = `https://api.nexray.web.id/downloader/ytmp4?url=${encodeURIComponent(url)}&resolusi=${resolusi}`

     let res = await fetch(api)
     let json = await safeJson(res, { status: false })

     if (!json.status) throw 'Gagal mengambil video'

     let data = json.result

     let caption = `*${data.title}*
Durasi: ${data.duration}s
Resolusi: ${data.resolusi}p
🍹 Nih videonya wok~`

     await conn.sendMessage(m.chat, {
        video: { url: data.url },
        caption
     }, { quoted: m })
  }

  handler.help = ['playvid', 'ytmp4']
  handler.tags = ['download']
  handler.command = ['playvid']
  handler.limit = true

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _ytv.tags = ['download']


  const rbPlugin = oneCommand(_ytv, 'playvid')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/playvid", feature)

let handler = (m, ctx) => rbRun("download/playvid", m, ctx)

handler.command = ['playvid']
handler.help = ['playvid']
handler.tags = ['download']

export default handler
