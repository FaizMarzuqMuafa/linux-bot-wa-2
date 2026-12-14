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
import { tempMailRead } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const fail = (reply, e) => reply(e.friendly ? e.message : `❌ ${e.message}`)

  async function read(reply, prefix, id) {
      if (!id) return reply(`Contoh: ${prefix}pesanmail <message_id>`)

      const msg = await tempMailRead(id)
      const rawContent = msg.content || ''

      const links = [...new Set(rawContent.match(/(https?:\/\/[^\s"'<>]+)/g) || [])]
      const linkSection = links.length
          ? '\n\n🔗 *Link yang Ditemukan:*\n' + links.map((link, i) => `${i + 1}. ${link}`).join('\n')
          : ''

      const cleanContent = rawContent.replace(/<[^>]*>/g, '').trim()

      return reply(`📨 *Isi Pesan*
📌 Subjek: ${msg.subject}
👤 Dari: ${msg.from} <${msg.fromEmail}>
🕐 Diterima: ${msg.receivedAt}
🆔 ID: ${msg.id}

📬 Pesan:
${cleanContent || '(Tidak ada isi)'}${linkSection}`)
  }

  let handler = async (m, { text, reply, prefix }) => {
      try {
          return await read(reply, prefix, String(text || '').trim())
      } catch (e) {
          fail(reply, e)
      }
  }

  handler.command = ['pesanmail']
  handler.help = ['pesanmail <id>']
  handler.tags = ['tools']

  handler.native = true
  return handler
}

rbRegister("tools/pesanmail", feature)

let handler = (m, ctx) => rbRun("tools/pesanmail", m, ctx)

handler.command = ['pesanmail']
handler.help = ['pesanmail <id>']
handler.tags = ['tools']

export default handler
