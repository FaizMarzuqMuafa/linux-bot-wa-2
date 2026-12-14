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
import { need, normalize, setCurrent, link, ChannelError, explain } from './setch.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const p = prefix || '.'
      const raw = String(text || '')
      try {
          need(sock, 'newsletterCreate')
          const [name, ...d] = raw.split('|')
          const desc = d.join('|').trim()
          if (!name.trim()) return reply(`Format: ${p}chcreate <nama saluran> | <deskripsi>\nContoh: ${p}chcreate Info Kaguya | Pembaruan fitur bot`)
          if (name.trim().length > 100) return reply('Nama saluran maksimal 100 karakter.')
          const md = normalize(await sock.newsletterCreate(name.trim(), desc || undefined))
          if (!md.id) throw new ChannelError('Saluran dibuat, tetapi WhatsApp tidak mengembalikan datanya. Cek di aplikasi.')
          setCurrent({ id: md.id, name: md.name || name.trim(), role: md.role || 'OWNER' })
          return reply(`✅ Saluran dibuat: *${md.name || name.trim()}*\n🆔 ${md.id}${md.invite ? `\n🔗 ${link(md.invite)}` : ''}\nSudah dijadikan saluran bawaan (${p}swch, ${p}playch).`)
      } catch (err) {
          console.log('[CH] chcreate:', err.message)
          return reply(`❌ ${explain(err)}`)
      }
  }

  handler.command = ['chcreate']
  handler.help = ['chcreate <nama> | <deskripsi>']
  handler.tags = ['channel']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("channel/chcreate", feature)

let handler = (m, ctx) => rbRun("channel/chcreate", m, ctx)

handler.command = ['chcreate']
handler.help = ['chcreate <nama> | <deskripsi>']
handler.tags = ['channel']
handler.owner = true

export default handler
