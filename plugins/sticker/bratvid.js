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
import fs from 'fs'
import path from 'path'
import os from 'os'
import { bratVid } from 'brat-canvas/video'

const feature = async ({ rbG, rbLib }) => {
  const _bratvid = (() => {
  const pluginConfig = {
      name: 'bratvid',
      alias: [],
      category: 'sticker',
      description: 'Membuat sticker brat animated',
      usage: '.bratvid <text>',
      example: '.bratvid Hai semua',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 1,
      isEnabled: true
  }

  async function handler(m, { sock }) {
      const text = m.args.join(' ')
      if (!text) {
          return m.reply(`🎬 *BRAT VIDEO*\n\nSticker brat animasi.\n\n*COMMAND:*\n- \`${m.prefix}bratvid\` — Sticker brat animasi.\n\n*PENGGUNAAN:*\n\`${m.prefix}bratvid <teks>\``)
      }

      m.react('🕕')

      try {
          const tempFile = path.join(os.tmpdir(), `brat-${Date.now()}.webp`)
          const url = await bratVid(text, {
              outputFormat: 'mp4',
          })
          await fs.promises.writeFile(tempFile, url)
          await sock.sendVideoAsSticker(m.chat, tempFile, m, {
              packname: config.sticker.packname,
              author: config.sticker.author
          })
          await fs.promises.unlink(tempFile)
          m.react('✅')
      } catch (error) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _bratvid.tags = ['sticker']

  _bratvid.limit = true

  const rbPlugin = oneCommand(_bratvid, 'bratvid')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("sticker/bratvid", feature)

let handler = (m, ctx) => rbRun("sticker/bratvid", m, ctx)

handler.command = ['bratvid']
handler.help = ['bratvid']
handler.tags = ['sticker']
handler.description = 'Membuat sticker brat animated'
handler.example = '.bratvid Hai semua'
handler.limit = true

export default handler
