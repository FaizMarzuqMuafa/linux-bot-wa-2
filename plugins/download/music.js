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
import { wrapClassic, mergePlugins } from '../../lib/core/plugin-engine.js'
import fetch from 'node-fetch'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _soundcloud = (() => {

  let handler = async (m, { conn, text }) => {
    if (!text) throw `🎵 *SOUNDCLOUD*\n\nCari dan putar lagu dari SoundCloud.\n\n*COMMAND:*\n- \`${m.prefix || '.'}music\` — Cari/putar lagu.\n- \`${m.prefix || '.'}soundcloud\` — Alternatif music.\n\n*PENGGUNAAN:*\n\`${m.prefix || '.'}music <judul / link>\``

    await m.react('🕒')

    try {
      let res = await fetch(
        'https://kaizenapi.my.id/api/downloader/soundcloud?limit=1&query=' +
          encodeURIComponent(text)
      )

      let json = await res.json()

      if (!json.status || json.result.length === 0)
        throw 'Lagu tidak ditemukan.'

      let data = json.result[0]

      let caption = `SOUNDCLOUD DOWNLOADER

Judul: ${data.title}
Artis: ${data.artist}
Plays: ${data.plays}
Durasi: ${data.duration_seconds}s
URL: ${data.url}`

      await conn.sendMessage(
        m.chat,
        {
          image: { url: data.artwork },
          caption
        },
        { quoted: m }
      )

      await conn.sendMessage(
        m.chat,
        {
          audio: { url: data.stream_url },
          mimetype: 'audio/mpeg',
          fileName: `${data.title}.mp3`
        },
        { quoted: m }
      )
    } catch (e) {
      throw 'Yahh error.'
    }
  }

  handler.help = ['soundcloudplay']
  handler.tags = ['download']
  handler.command = ['soundcloud']
  handler.limit = true

  const __plugin = wrapClassic(handler)

    return __plugin
  })()

  const __plugin = mergePlugins(
      'download',
      _soundcloud
  )


  const rbPlugin = oneCommand(__plugin, 'music')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/music", feature)

let handler = (m, ctx) => rbRun("download/music", m, ctx)

handler.command = ['music', 'soundcloud']
handler.help = ['music']
handler.tags = ['download']

export default handler
