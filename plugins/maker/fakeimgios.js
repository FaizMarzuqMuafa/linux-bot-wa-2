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
import { wrapPlugin } from '../../lib/core/plugin-engine.js'

import axios from 'axios'
import { config as config } from '../../lib/core/plugin-engine.js'
import { uploadToTmpFiles } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'fakeimgios',
      alias: ['imgios'],
      category: 'maker',
      description: 'Membuat gambar ss ios',
      usage: '.fakeimgios',
      example: '.fakeimgios',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }

  async function handler(m, { sock }) {
       const isImage = m.isImage || (m.quoted && m.quoted.isImage)
          
          if (!isImage) {
              m.react('❌')
              return m.reply(
                  `📷 *FAKE IMG IOS*\n\n` +
                  `Tolong Reply gambar nya`
              )
          }
          
          let imageBuffer
          if (m.isImage && m.download) {
              imageBuffer = await m.download()
          } else if (m.quoted && m.quoted.isImage && m.quoted.download) {
              imageBuffer = await m.quoted.download()
          }
          
          if (!imageBuffer) {
              m.react('❌')
              return m.reply(`❌ *Gomen ne~* ✦\n\n> Tidak bisa download gambar~ 🥺`)
          }
      
      m.react('🕕')
      
      try {
          const gmbr = await uploadToTmpFiles(imageBuffer, {
              filename: 'image.jpg',
              contentType: 'image/jpeg'
          })
          await sock.sendMedia(m.chat, `https://kazztzyy.my.id/api/maker/img2ios?image=${encodeURIComponent(gmbr.directUrl)}`, null, m, {
              type: 'image',
          })
          
          m.react('✅')
          
      } catch (error) {
          m.react('❌')
          m.reply(`❌ *Gomen ne~* ✦\n\n> ${error.message}\n\n_Ai udah coba yang terbaik tapi gagal juga... coba lagi nanti ya~ 🌸_`)
      }
  }

  pluginConfig.category = 'maker'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("maker/fakeimgios", feature)

let handler = (m, ctx) => rbRun("maker/fakeimgios", m, ctx)

handler.command = ['fakeimgios', 'imgios']
handler.help = ['.fakeimgios']
handler.tags = ['maker']
handler.description = 'Membuat gambar ss ios'
handler.example = '.fakeimgios'
handler.limit = true

export default handler
