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
import { likee } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const _likeedl = (() => {
  const pluginConfig = {
      name: 'likeedl',
      alias: [],
      category: 'download',
      description: 'Download video Likee',
      usage: '.likeedl <url>',
      example: '.likeedl https://likee.video/@xxx',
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
              `🎬 *LIKEE*\n\nDownload video Likee.\n\n*COMMAND:*\n- \`${m.prefix}likeedl\` — Download video Likee.\n\n*PENGGUNAAN:*\n\`${m.prefix}likeedl <url>\``
          )
      }

      if (!url.match(/likee\.(video|com)/i)) {
          return m.reply(`❌ URL tidak valid. Gunakan link Likee.`)
      }

      await m.react('🕕')

      try {
          const data = await likee(url)

          if (!data) {
              return m.reply(`❌ Gagal mengambil video. Coba link lain.`)
          }

          const videoUrl = data.without_watermark || data.with_watermark

          if (!videoUrl) {
              return m.reply(`❌ Video tidak ditemukan.`)
          }

          await sock.sendMedia(m.chat, videoUrl, null, m, {
              type: 'video',
              contextInfo: {
                  forwardingScore: 99,
                  isForwarded: true
              }
          })

          await m.react('✅')
      } catch (err) {
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _likeedl.tags = ['download']

  _likeedl.limit = true

  const rbPlugin = oneCommand(_likeedl, 'likeedl')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/likeedl", feature)

let handler = (m, ctx) => rbRun("download/likeedl", m, ctx)

handler.command = ['likeedl']
handler.help = ['likeedl']
handler.tags = ['download']
handler.description = 'Download video Likee'
handler.example = '.likeedl https://likee.video/@xxx'
handler.limit = true

export default handler
