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

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, reply }) => {
      try {
          const { data } = await axios.get('https://raw.githubusercontent.com/ShirokamiRyzen/WAbot-DB/main/fitur_db/anime_loli.json', { timeout: 20000 })
          if (!Array.isArray(data) || !data.length) return reply('❌ Data gambar kosong.')
          const url = data[Math.floor(Math.random() * data.length)]
          return await sock.sendMessage(m.chat, { image: { url }, caption: 'Nih Kak' }, { quoted: m })
      } catch (e) {
          return reply(`❌ Gagal mengambil gambar: ${e.response?.status || e.message}`)
      }
  }

  handler.command = ['loli']
  handler.help = ['loli']
  handler.tags = ['anime']
  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("anime/loli", feature)

let handler = (m, ctx) => rbRun("anime/loli", m, ctx)

handler.command = ['loli']
handler.help = ['loli']
handler.tags = ['anime']
handler.limit = true

export default handler
