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
import { identifyAudio } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { reply, prefix, command }) => {
      const media = pickMedia(m)
      if (!media || !/audio|video/.test(media.mime)) {
          return reply(`Kirim atau reply audio/video dengan perintah *${prefix}${command}*`)
      }

      try {
          await reply('🔍 Mendeteksi musik...')
          const track = await identifyAudio(await media.download())
          if (!track) return reply('❌ Lagu tidak ditemukan / tidak terdeteksi.')

          const out = `— *SONG IDENTIFIED* —\n\n` +
              `🎵 *Judul:* ${track.title || '-'}\n` +
              `👤 *Artis:* ${track.artist || '-'}\n` +
              `💿 *Album:* ${track.album || '-'}\n` +
              `📅 *Rilis:* ${track.release_date || '-'}\n` +
              (track.spotify?.external_urls?.spotify ? `\n🟢 Spotify: ${track.spotify.external_urls.spotify}` : '')

          await reply(out.trim())
      } catch (e) {
          reply(`❌ Error: ${e.message}`)
      }
  }

  handler.command = ['whatmusic']
  handler.help = ['whatmusic']
  handler.tags = ['tools']

  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("tools/whatmusic", feature)

let handler = (m, ctx) => rbRun("tools/whatmusic", m, ctx)

handler.command = ['whatmusic']
handler.help = ['whatmusic']
handler.tags = ['tools']
handler.limit = true

export default handler
