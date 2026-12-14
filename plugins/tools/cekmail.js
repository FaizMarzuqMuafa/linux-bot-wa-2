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
import { tempMailInbox } from '../../lib/services/scraper.js'

const feature = async ({ rbG, rbLib }) => {
  const fail = (reply, e) => reply(e.friendly ? e.message : `❌ ${e.message}`)

  async function inbox(reply, prefix, email) {
      if (!email) return reply(`Contoh: ${prefix}cekmail <alamat_email>`)

      const { mailbox, messages } = await tempMailInbox(email)
      if (!messages.length) return reply('📭 Belum ada pesan yang masuk.')

      let out = `📥 *Daftar Pesan Masuk*\n📫 Email: ${mailbox}\n\n`
      out += messages.map((v, i) => `🔹 *${i + 1}*. ${v.subject || '(Tanpa Subjek)'}\n📩 ID: ${v.id}`).join('\n\n')
      return reply(out + `\n\nBaca isi pesan: *${prefix}pesanmail <id>*`)
  }

  let handler = async (m, { text, reply, prefix }) => {
      try {
          return await inbox(reply, prefix, String(text || '').trim())
      } catch (e) {
          fail(reply, e)
      }
  }

  handler.command = ['cekmail']
  handler.help = ['cekmail <email>']
  handler.tags = ['tools']

  handler.native = true
  return handler
}

rbRegister("tools/cekmail", feature)

let handler = (m, ctx) => rbRun("tools/cekmail", m, ctx)

handler.command = ['cekmail']
handler.help = ['cekmail <email>']
handler.tags = ['tools']

export default handler
