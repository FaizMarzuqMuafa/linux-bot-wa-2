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
  const _aio2 = (() => {
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    await m.react('✨')

    if (!text) {
      return conn.reply(
        m.chat,
        `📥 *ALL IN ONE V2*\n\nDownloader all-in-one versi 2.\n\n*COMMAND:*\n- \`${usedPrefix}aio2\` — Download dari link.\n\n*PENGGUNAAN:*\n\`${usedPrefix}aio2 <url>\``,
        m
      )
    }

    try {
      let api = `${global.APIs.faa}/faa/aio?url=${encodeURIComponent(text)}`
      let res = await fetch(api)
      let json = await res.json()

      if (!json.status) throw 'Gagal mengambil data.'

      let data = json.result
      let videoUrl = data.download_url

      await conn.sendMessage(m.chat, {
        video: { url: videoUrl },
        caption: data.title || 'Video berhasil diunduh'
      }, { quoted: m })
    } catch (e) {
      console.error(e)
      conn.reply(m.chat, '⚠️ Gagal mengambil video.', m)
    }
  }

  handler.help = ['aio2 <url>']
  handler.tags = ['download']
  handler.command = ['aio2']
  handler.limit = true

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  _aio2.tags = ['download']


  const rbPlugin = oneCommand(_aio2, 'aio2')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/aio2", feature)

let handler = (m, ctx) => rbRun("download/aio2", m, ctx)

handler.command = ['aio2']
handler.help = ['aio2']
handler.tags = ['download']

export default handler
