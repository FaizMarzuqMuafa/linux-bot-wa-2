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
import { capcut } from 'btch-downloader'

const feature = async ({ rbG, rbLib }) => {
  const _capcutdl = (() => {
  const pluginConfig = {
      name: 'capcutdl',
      alias: [],
      category: 'download',
      description: 'Download video CapCut',
      usage: '.capcutdl <url>',
      example: '.capcutdl https://www.capcut.com/t/xxx',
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
              `🎬 *CAPCUT*\n\nDownload video CapCut.\n\n*COMMAND:*\n- \`${m.prefix}capcutdl\` — Download video CapCut.\n\n*PENGGUNAAN:*\n\`${m.prefix}capcutdl <url>\``
          )
      }

      if (!url.match(/capcut\.com/i)) {
          return m.reply(`❌ URL tidak valid. Gunakan link CapCut.`)
      }

      await m.react('🕕')

      try {
          const data = await capcut(url)

          if (!data?.status || !data?.originalVideoUrl) {
              return m.reply(`❌ Gagal mengambil video. Coba link lain.`)
          }

          await sock.sendMedia(m.chat, data.originalVideoUrl, null, m, {
              type: 'video',
              contextInfo: {
                  forwardingScore: 99,
                  isForwarded: true
              }
          })
      } catch (err) {
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _capcutdl.tags = ['download']

  _capcutdl.limit = true

  const rbPlugin = oneCommand(_capcutdl, 'capcutdl')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("download/capcutdl", feature)

let handler = (m, ctx) => rbRun("download/capcutdl", m, ctx)

handler.command = ['capcutdl']
handler.help = ['capcutdl']
handler.tags = ['download']
handler.description = 'Download video CapCut'
handler.example = '.capcutdl https://www.capcut.com/t/xxx'
handler.limit = true

export default handler
