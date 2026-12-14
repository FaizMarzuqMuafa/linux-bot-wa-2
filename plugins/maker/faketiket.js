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

import { createCanvas, loadImage } from '@napi-rs/canvas';
import axios from 'axios';
import { config as config } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'faketiket',
      alias: ['tiketfake', 'faketicket', 'fakepesawat'],
      category: 'maker',
      description: 'Bikin fake tiket pesawat (buat konten/gaguan doang)',
      usage: '.faketiket <dari> | <tujuan> | <nama>',
      example: '.faketiket Jakarta | Tokyo | Kaguya',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 8,
      energi: 1,
      isEnabled: true
  }

  const TEMPLATE_URL = 'https://i.imgur.com/tiket-template.png'

  async function generateFakeTiket(dari, tujuan, nama) {
      const templateBuffer = await axios.get(TEMPLATE_URL, { responseType: 'arraybuffer' })
      const template = await loadImage(Buffer.from(templateBuffer.data))
      
      const canvas = createCanvas(template.width, template.height)
      const ctx = canvas.getContext('2d')
      
      ctx.drawImage(template, 0, 0)
      
      ctx.font = 'bold 18px "Arial"'
      ctx.fillStyle = '#000000'
      ctx.textAlign = 'center'
      
      ctx.fillText(dari.toUpperCase(), canvas.width / 4, 150)
      
      ctx.fillText(tujuan.toUpperCase(), canvas.width * 3 / 4, 150)
      
      ctx.font = 'bold 14px "Arial"'
      ctx.fillText(nama.toUpperCase(), canvas.width / 2, 220)
      
      const flightNo = 'ZT' + Math.floor(Math.random() * 900 + 100)
      ctx.fillText(flightNo, canvas.width / 2, 260)
      
      const gate = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + Math.floor(Math.random() * 30 + 1)
      ctx.fillText(gate, canvas.width / 2, 300)
      
      const seat = String.fromCharCode(65 + Math.floor(Math.random() * 10)) + Math.floor(Math.random() * 30 + 1)
      ctx.fillText(seat, canvas.width / 2, 340)
      
      const now = new Date()
      now.setDate(now.getDate() + Math.floor(Math.random() * 30))
      ctx.fillText(now.toLocaleDateString('id-ID'), canvas.width / 2, 380)
      
      const waktu = `${Math.floor(Math.random() * 23)}:${Math.floor(Math.random() * 60)}`
      ctx.fillText(waktu, canvas.width / 2, 420)
      
      return canvas.toBuffer('image/png')
  }

  async function handler(m, { sock }) {
      const text = m.args.join(' ') || m.text?.trim() || ''
      
      if (!text) {
          return m.reply(
              `💕 *ғᴀᴋᴇ ᴛɪᴋᴇᴛ ᴘᴇꜱᴀᴡᴀᴛ* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Cara Pakai*\n` +
              `┃\n` +
              `┃   ${m.prefix}faketiket <dari> | <tujuan> | <nama>\n` +
              `┃\n` +
              `┃ ✦ *Contoh*\n` +
              `┃\n` +
              `┃   ${m.prefix}faketiket Jakarta | Tokyo | Kaguya\n` +
              `┃\n` +
              `┃ 💗 *Kaguya:* Mau kemana darling~?\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }
      
      const parts = text.split('|').map(p => p.trim())
      const dari = parts[0] || 'Jakarta'
      const tujuan = parts[1] || 'Tokyo'
      const nama = parts[2] || 'Darling'
      
      m.react('💕')
      await m.reply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Kaguya:* Lagi bikin tiket pesawat darling~`)
      
      try {
          const imageBuffer = await generateFakeTiket(dari, tujuan, nama)
          
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: `💕 *ғᴀᴋᴇ ᴛɪᴋᴇᴛ* 💕\n\n` +
                      `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
                      `┃ ✅ *ʙᴇʀʜᴀꜱɪʟ*\n` +
                      `┃ ✈️ *ʀᴜᴛᴇ*: ${dari} → ${tujuan}\n` +
                      `┃ 👤 *ɴᴀᴍᴀ*: ${nama}\n` +
                      `┃\n` +
                      `┃ 💗 *Kaguya:* Ini tiketnya darling~ selamat jalan-jalan! 🗿\n` +
                      `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          }, { quoted: m })
          
          m.react('✅')
          
      } catch (err) {
          console.error('[FakeTiket] Error:', err)
          m.react('💔')
          return m.reply(`💔 *ᴇʀʀᴏʀ*\n\n> ${err.message}`)
      }
  }

  pluginConfig.category = 'maker'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("maker/faketiket", feature)

let handler = (m, ctx) => rbRun("maker/faketiket", m, ctx)

handler.command = ['faketiket', 'tiketfake', 'faketicket', 'fakepesawat']
handler.help = ['.faketiket <dari> | <tujuan> | <nama>']
handler.tags = ['maker']
handler.description = 'Bikin fake tiket pesawat (buat konten/gaguan doang)'
handler.example = '.faketiket Jakarta | Tokyo | Kaguya'
handler.limit = true

export default handler
