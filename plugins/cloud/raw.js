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
import { reactTo } from '../../lib/utils/file.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, command, reply }) => {
      if (!text) return reply(`❌ *Format salah!*\n\nContoh: *${prefix}${command} whiskeysockets/baileys/package.json*\natau raw URL GitHub.`)

      let rawUrl = text.trim()
      if (rawUrl.startsWith('https://raw.githubusercontent.com/')) {
      } else if (rawUrl.startsWith('https://github.com/')) {
          rawUrl = rawUrl.replace('github.com', 'raw.githubusercontent.com').replace('/blob/', '/')
      } else {
          const parts = rawUrl.split('/')
          if (parts.length < 3) return reply('❌ Format tidak valid! Gunakan format *owner/repo/path/file.ext*')
          rawUrl = `https://raw.githubusercontent.com/${parts[0]}/${parts[1]}/HEAD/${parts.slice(2).join('/')}`
      }

      await reactTo(sock, m, '⏳')
      try {
          const res = await axios.get(rawUrl, { headers: { 'user-agent': 'Mozilla/5.0' }, timeout: 15000, responseType: 'text', transformResponse: [d => d] })
          let content = String(res.data)
          if (content.length > 4000) content = content.slice(0, 4000) + '\n\n... (terpotong karena isi file terlalu panjang)'
          await reply(`📄 *RAW FILE GITHUB*\n🔗 ${rawUrl}\n\n\`\`\`\n${content}\n\`\`\``)
          await reactTo(sock, m, '✅')
      } catch (e) {
          console.error('[GHRAW ERROR]', e?.message || e)
          await reactTo(sock, m, '❌')
          return reply(`❌ Gagal mengambil raw file GitHub! Pastikan path file atau URL benar.\nURL: ${rawUrl}`)
      }
  }

  handler.command = ['raw']
  handler.help = ['raw']
  handler.tags = ['cloud']

  handler.native = true
  return handler
}

rbRegister("cloud/raw", feature)

let handler = (m, ctx) => rbRun("cloud/raw", m, ctx)

handler.command = ['raw']
handler.help = ['raw']
handler.tags = ['cloud']

export default handler
