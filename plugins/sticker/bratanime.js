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
import { config, te, wrapPlugin, oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _animebrat = (() => {
  const pluginConfig = {
      name: 'bratanime',
      alias: [],
      category: 'sticker',
      description: 'Membuat sticker brat',
      usage: '.bratanime <text>',
      example: '.bratanime Hai semua',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }

  async function handler(m, { sock }) {
      const text = m.args.join(' ')
      if (!text) {
          return m.reply(`🖼️ *BRAT ANIME*\n\nSticker brat bergaya anime.\n\n*COMMAND:*\n- \`${m.prefix}bratanime\` — Sticker brat bergaya anime.\n\n*PENGGUNAAN:*\n\`${m.prefix}bratanime <teks>\``)
      }

      m.react('🕕')

      try {
          const url = `https://api.nexray.web.id/maker/bratanime?text=${encodeURIComponent(text)}`
          await sock.sendImageAsSticker(m.chat, url, m, {
              packname: config.sticker.packname,
              author: config.sticker.author
          })
          m.react('✅')
      } catch (error) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _animebrat.tags = ['sticker']

  _animebrat.limit = true

  const rbPlugin = oneCommand(_animebrat, 'bratanime')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("sticker/bratanime", feature)

let handler = (m, ctx) => rbRun("sticker/bratanime", m, ctx)

handler.command = ['bratanime']
handler.help = ['bratanime']
handler.tags = ['sticker']
handler.description = 'Sticker brat anime'
handler.example = '.bratanime Hai semua'
handler.limit = true

export default handler
