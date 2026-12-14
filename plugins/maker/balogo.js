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
import axios from 'axios'
import sharp from 'sharp'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import { config, te, wrapPlugin, mergePlugins, uploadToTmpFilesOrg as uploadToTmpFiles, uploadToCatboxFile as uploadToCatbox } from '../../lib/core/plugin-engine.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _balogo = (() => {
  const pluginConfig = {
      name: 'balogo',
      alias: [],
      category: 'maker',
      description: 'Membuat logo Blue Archive style',
      usage: '.balogo <textL> & <textR>',
      example: '.balogo Blue & Archive',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }

  async function handler(m, { sock }) {
      const input = m.text?.trim() || ''
      const parts = input.split(/[&,]/).map(s => s.trim()).filter(s => s)

      if (parts.length < 2) {
          return m.reply(`🎮 *ʙʟᴜᴇ ᴀʀᴄʜɪᴠᴇ ʟᴏɢᴏ*\n\n> Masukkan 2 teks untuk logo\n\n> Contoh: ${m.prefix}balogo Blue & Archive`)
      }

      const textL = parts[0]
      const textR = parts[1]

      m.react('🕕')

      try {
          await sock.sendMessage(m.chat, { image: { url: `https://api.nexray.web.id/maker/balogo?text=${encodeURIComponent(textL)} ${encodeURIComponent(textR)}` } }, { quoted: m })

          m.react('✅')
      } catch (error) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }

    return wrapPlugin(pluginConfig, handler)
  })()

  const __plugin = mergePlugins(
      'maker',
      _balogo
  )

  __plugin.limit = true

  const rbPlugin = oneCommand(__plugin, 'balogo')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("maker/balogo", feature)

let handler = (m, ctx) => rbRun("maker/balogo", m, ctx)

handler.command = ['balogo']
handler.help = ['balogo']
handler.tags = ['maker']
handler.limit = true

export default handler
