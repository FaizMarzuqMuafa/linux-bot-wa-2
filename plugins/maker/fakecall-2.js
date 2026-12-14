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
import FormData from 'form-data'
import { te } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: ['fakecall', 'fakecall-android', 'fakecall-ios'],
      alias: ['fakecallwa'],
      category: 'maker',
      description: 'Membuat gambar fake call WhatsApp (Tersedia versi Android dan iOS)',
      usage: '.fakecall nama | durasi',
      example: '.fakecall Kaguya | 19:00',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }

  async function handler(m, { sock }) {
      const cmd = m.command.toLowerCase()
      const text = m.text

      if (!text || !text.includes('|')) {
          let helpText = `Halo! Sepertinya format yang kamu masukkan kurang tepat.\n\n`
          helpText += `Fitur ini digunakan untuk membuat gambar panggilan palsu (Fake Call) seolah-olah seseorang sedang meneleponmu secara langsung.\n\n`
          helpText += `*Daftar Perintah yang Tersedia:*\n`
          helpText += `- *${m.prefix}fakecall* (Untuk tampilan panggilan Android)\n`
          helpText += `- *${m.prefix}fakecall-ios* (Untuk tampilan panggilan iPhone atau iOS)\n\n`
          helpText += `*Cara Penggunaan:*\n`
          helpText += `Ketik perintah diikuti dengan *Nama* dan *Durasi* yang dipisahkan oleh tanda pipa (|).\n\n`
          helpText += `*Contoh Penggunaan:*\n`
          helpText += `- *${m.prefix}fakecall Kaguya | 03:33:33*\n`
          helpText += `- *${m.prefix}fakecall-ios Sayangku | 12:00:00*\n\n`
          helpText += `*Tips Tambahan:*\n`
          helpText += `Kamu bisa me-reply (membalas) sebuah gambar jika ingin menggunakan foto tersebut sebagai avatar profil sang penelepon!`
          
          return m.reply(helpText)
      }

      const [nama, durasi] = text.split('|').map(s => s.trim())

      if (!nama) {
          return m.reply(`Maaf, nama penelepon tidak boleh dikosongkan. Silakan isi namanya terlebih dahulu!`)
      }

      if (!durasi) {
          return m.reply(`Maaf, durasi panggilan tidak boleh dikosongkan. Silakan isi durasinya terlebih dahulu!`)
      }

      await m.react('🕕')

      try {
          let bufferBase
          
          if (m.isImage) {
              try {
                  bufferBase = await m.download()
              } catch (err) {}
          } else if (m.quoted?.isImage) {
              try {
                  bufferBase = await m.quoted.download()
              } catch (err) {}
          }

          if (!bufferBase) {
              try {
                  const ppUrl = await sock.profilePictureUrl(m.sender, 'image')
                  const res = await axios.get(ppUrl, { responseType: 'arraybuffer' })
                  bufferBase = Buffer.from(res.data)
              } catch (err) {
                  const res = await axios.get('https://files.catbox.moe/nwvkbt.png', { responseType: 'arraybuffer' })
                  bufferBase = Buffer.from(res.data)
              }
          }

          const form = new FormData()
          form.append('avatarUrl', bufferBase, { filename: 'avatar.jpg', contentType: 'image/jpeg' })
          form.append('name', nama)
          form.append('duration', durasi)

          let endpoint = 'fakecall-android'
          if (cmd === 'fakecall-ios') {
              endpoint = 'fakecall-ios'
          }

          const apiUrl = `https://my.izuka-api.xyz/api/canvas/${endpoint}`

          const response = await axios.post(apiUrl, form, {
              headers: form.getHeaders(),
              responseType: 'arraybuffer'
          })

          await sock.sendMessage(m.chat, { image: Buffer.from(response.data) }, { quoted: m })

          await m.react('📞')

      } catch (err) {
          await m.react('☢')
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }

  pluginConfig.category = 'maker'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("maker/fakecall-2", feature)

let handler = (m, ctx) => rbRun("maker/fakecall-2", m, ctx)

handler.command = ['fakecall', 'fakecall-android', 'fakecall-ios', 'fakecallwa']
handler.help = ['.fakecall nama | durasi']
handler.tags = ['maker']
handler.description = 'Membuat gambar fake call WhatsApp (Tersedia versi Android dan iOS)'
handler.example = '.fakecall Kaguya | 19:00'
handler.limit = true

export default handler
