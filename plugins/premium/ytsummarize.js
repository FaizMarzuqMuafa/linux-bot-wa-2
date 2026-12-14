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

import axios from 'axios';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'ytsummarize',
      alias: ['ytsummary', 'summarizeyt', 'ringkasyt'],
      category: "Premium",
      description: 'Ringkasan video YouTube dengan AI',
      usage: '.ytsummarize <url>',
      example: '.ytsummarize https://youtu.be/xxxxx',
      isOwner: false,
      isPremium: true,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 3,
      isEnabled: true
  }

  async function handler(m, { sock }) {
      const url = m.args[0]
      
      if (!url) {
          return m.reply(`📺 *ʏᴛ sᴜᴍᴍᴀʀɪᴢᴇ*\n\n> Masukkan URL YouTube\n\n\`Contoh: ${m.prefix}ytsummarize https://youtu.be/xxxxx\``)
      }
      
      if (!url.match(/youtu\.?be/i)) {
          return m.reply(`❌ URL YouTube tidak valid!`)
      }
      
      m.react('⏳')
      await m.reply(`📺 Meringkas video...\n> _Proses ini memerlukan waktu ±25 detik_`)
      
      try {
          const res = await axios.get(`https://api.nekolabs.web.id/tools/yt-summarizer/v2?url=${encodeURIComponent(url)}&language=id`, {
              timeout: 180000
          })
          
          if (!res.data?.success || !res.data?.result?.content) {
              m.react('❌')
              return m.reply(`❌ Gagal meringkas video`)
          }
          
          const data = res.data.result
          const content = data.content
          const duration = Math.floor(data.video_duration / 60)
          const thumbnail = data.video_thumbnail_url
          
          m.react('✅')
          
          let caption = `📺 *ʏᴛ sᴜᴍᴍᴀʀɪᴢᴇ*\n\n`
          caption += `> ⏱️ Durasi: ${duration} menit\n`
          caption += `> 🆔 Video ID: ${data.video_id}\n\n`
          caption += `${content.substring(0, 3500)}${content.length > 3500 ? '\n\n...(terpotong)' : ''}`
          
          if (thumbnail) {
              await sock.sendMessage(m.chat, {
                  image: { url: thumbnail },
                  caption: caption
              }, { quoted: m })
          } else {
              await m.reply(caption)
          }
          
      } catch (error) {
          m.react('❌')
          m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
      }
  }

  pluginConfig.category = 'premium'
  const __plugin = wrapPlugin(pluginConfig, handler)
  __plugin.limit = true

  __plugin.native = true
  return __plugin
}

rbRegister("premium/ytsummarize", feature)

let handler = (m, ctx) => rbRun("premium/ytsummarize", m, ctx)

handler.command = ['ytsummarize', 'ytsummary', 'summarizeyt', 'ringkasyt']
handler.help = ['.ytsummarize <url>']
handler.tags = ['premium']
handler.description = 'Ringkasan video YouTube dengan AI'
handler.example = '.ytsummarize https://youtu.be/xxxxx'
handler.premium = true
handler.limit = true

export default handler
