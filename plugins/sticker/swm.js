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
import { addExifToWebp } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const _swm = (() => {
  const pluginConfig = {
      name: 'swm',
      alias: [],
      category: 'sticker',
      description: 'Mengganti packname dan author pada sticker',
      usage: '.swm <packname> atau .swm <packname>|<author>',
      example: '.swm BotName',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }

  async function handler(m, { sock, config: botConfig }) {
      const quoted = m.quoted

      if (!quoted) {
          return m.reply(
              `🖼️ *STICKER WATERMARK*\n\nMengganti packname dan author sticker.\n\n*COMMAND:*\n- \`${m.prefix}swm\` — Ganti watermark sticker.\n\n*PENGGUNAAN:*\nReply sticker dengan \`${m.prefix}swm NamaPack\` atau \`${m.prefix}swm NamaPack|NamaAuthor\``
          )
      }

      const isSticker = quoted.type === 'stickerMessage' || quoted.isSticker
      if (!isSticker) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Reply pesan sticker, bukan ${quoted.type?.replace('Message', '') || 'media lain'}`)
      }

      const input = m.text?.trim()
      if (!input) {
          return m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> Masukkan packname\n\n` +
              `*ᴄᴏɴᴛᴏʜ:*\n` +
              `> \`${m.prefix}swm NamaPack\`\n` +
              `> \`${m.prefix}swm NamaPack|NamaAuthor\` _(+ author)_`
          )
      }

      let packname, author

      if (input.includes('|')) {
          const parts = input.split('|')
          packname = parts[0]?.trim() || ''
          author = parts[1]?.trim() || ''
      } else {
          packname = input
          author = ''
      }

      m.react('🕕')

      try {
          const buffer = await quoted.download()

          if (!buffer || buffer.length === 0) {
              m.react('❌')
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Gagal mendownload sticker`)
          }

          const exifOpts = { packname, author, emojis: ['🤖'] }
          const riff = buffer.slice(0, 4).toString('ascii')
          const webpSig = buffer.length >= 12 ? buffer.slice(8, 12).toString('ascii') : ''
          const isWebp = riff === 'RIFF' && webpSig === 'WEBP'

          if (isWebp) {
              const stickerBuffer = await addExifToWebp(buffer, exifOpts)
              await sock.sendMessage(m.chat, {
                  sticker: stickerBuffer,
                  contextInfo: { isForwarded: true, forwardingScore: 1 }
              }, { quoted: m })
          } else {
              const isVideo = buffer.slice(0, 3).toString('hex') === '000000' ||
                              buffer.slice(4, 8).toString('ascii') === 'ftyp'

              if (isVideo) {
                  await sock.sendVideoAsSticker(m.chat, buffer, m, exifOpts)
              } else {
                  await sock.sendImageAsSticker(m.chat, buffer, m, exifOpts)
              }
          }

          m.react('✅')
      } catch (error) {
          console.error('[SWM] Error:', error.message)
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }

  const __plugin = wrapPlugin(pluginConfig, handler)

    return __plugin
  })()

  _swm.tags = ['sticker']


  const rbPlugin = oneCommand(_swm, 'swm')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("sticker/swm", feature)

let handler = (m, ctx) => rbRun("sticker/swm", m, ctx)

handler.command = ['swm']
handler.help = ['swm']
handler.tags = ['sticker']
handler.description = 'Mengganti packname dan author pada sticker'
handler.example = '.swm BotName'

export default handler
