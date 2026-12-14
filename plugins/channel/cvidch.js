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


const feature = async ({ rbG, rbLib }) => {


  let handler = async (m, { sock, text, prefix, command, reply }) => {
      let idch = ''
      if (text) {
          idch = text.match(/\d+@newsletter/)?.[0] || ''
      } else if (m.quoted) {
          const q = m.quoted.text || m.quoted.caption || ''
          idch = q.match(/\d+@newsletter/)?.[0] || ''
      }

      if (!idch) return reply(`Contoh: ${prefix || '.'}${command} xxxx@newsletter\natau reply pesan yang mengandung newsletter id`)

      try {
          const meta = await sock.newsletterMetadata('jid', idch)
          const tm = meta.thread_metadata || {}
          const name = tm.name?.text || 'Unknown'
          const subs = Number(tm.subscribers_count || 0).toLocaleString('id-ID')
          const url = tm.invite ? `https://whatsapp.com/channel/${tm.invite}` : '-'
          return reply(`*INFO SALURAN*\n\n- Nama: ${name}\n- Pengikut: ${subs}\n- ID: ${idch}\n- Link: ${url}`)
      } catch (e) {
          return reply(`*ERROR!*\n\n${e.message}`)
      }
  }

  handler.command = ['cvidch']
  handler.help = ['cvidch <id@newsletter>']
  handler.tags = ['channel']
  handler.limit = true

  handler.native = true
  return handler
}

rbRegister("channel/cvidch", feature)

let handler = (m, ctx) => rbRun("channel/cvidch", m, ctx)

handler.command = ['cvidch']
handler.help = ['cvidch <id@newsletter>']
handler.tags = ['channel']
handler.limit = true

export default handler
