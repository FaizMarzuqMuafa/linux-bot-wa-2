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
import { te, wrapPlugin, oneCommand } from '../../lib/core/plugin-engine.js'
import { fbdown } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const _facebookdl = (() => {
  const pluginConfig = {
      name: 'facebookdl',
      alias: [],
      category: 'download',
      description: 'Download video Facebook',
      usage: '.facebookdl <url>',
      example: '.facebookdl https://www.facebook.com/watch?v=xxx',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }

  async function handler(m, { sock }) {
      const url = m.text?.trim()

      if (!url) {
          return m.reply(
              `🎬 *FACEBOOK*\n\nDownload video Facebook.\n\n*COMMAND:*\n- \`${m.prefix}facebookdl\` — Download video Facebook.\n\n*PENGGUNAAN:*\n\`${m.prefix}facebookdl <url>\``
          )
      }

      if (!url.match(/facebook\.com|fb\.watch|fb\.com/i)) {
          return m.reply(`❌ URL tidak valid. Gunakan link Facebook.`)
      }

      await m.react('🕕')

      try {
          const data = await fbdown(url)

          if (!data?.status || !data.result || !data.result.medias || data.result.medias.length === 0) {
              await m.react('❌')
              return m.reply(`❌ Gagal mengambil video. Coba link lain atau pastikan postingan bersifat publik.\n\n_Catatan: Sistem saat ini belum mendukung download foto Facebook, hanya video._`)
          }

          let video = data.result.medias.find(m => m.quality === "hd") ||
                      data.result.medias.find(m => m.quality === "sd") ||
                      data.result.medias[0];

          if (!video || !video.url) {
              await m.react('❌')
              return m.reply(`❌ Video tidak ditemukan di link tersebut.\n\n_Catatan: Sistem saat ini belum mendukung download foto Facebook, hanya video._`)
          }

          let caption = `🎥 *FACEBOOK DOWNLOADER*\n\n`
          caption += `*Judul:* ${data.result.title || "Video Facebook"}\n`
          caption += `*Kualitas:* ${video.quality ? video.quality.toUpperCase() : "Normal"}\n`
          if (video.formattedSize) {
              caption += `*Ukuran:* ${video.formattedSize}\n`
          }
          caption += `\n_Catatan: Fitur ini tidak mensupport postingan foto._`

          await sock.sendMedia(m.chat, video.url, caption, m, {
              type: 'video',
              contextInfo: {
                  forwardingScore: 99,
                  isForwarded: true
              }
          })

          await m.react('✅')
      } catch (err) {
          await m.react('❌')
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _facebookdl.tags = ['download']

  _facebookdl.limit = true

  const rbPlugin = oneCommand(_facebookdl, 'facebookdl')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/facebookdl", feature)

let handler = (m, ctx) => rbRun("download/facebookdl", m, ctx)

handler.command = ['facebookdl']
handler.help = ['facebookdl']
handler.tags = ['download']
handler.description = 'Download video Facebook'
handler.example = '.facebookdl https://www.facebook.com/watch?v=xxx'
handler.limit = true

export default handler
