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
import { adapt } from '../../lib/core/plugin-engine.js'
import { store, menfessCari } from '../../lib/core/global-features.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, text, usedPrefix }) => {
      if (m.isGroup) return m.reply(global.mess.private)
      const k = store()
      const [a, b] = String(text || '').trim().split(/\s+/)
      const id = /^[A-Za-z0-9]{5}$/.test(a || '') ? a.toUpperCase() : ''
      const t = menfessCari(k, m.sender, { id, quotedId: m.quoted?.id })
      if (!t || t.d.from !== m.sender) return m.reply(`Format: *${usedPrefix}ungkapmenfess ID ya*`)
      if (t.d.tutup) return m.reply('Menfess itu sudah ditarik.')
      if (t.d.terungkap) return m.reply('Identitasmu sudah pernah kamu ungkap di menfess itu.')
      if (!/^(ya|y|yes|ok)$/i.test(id ? (b || '') : (a || ''))) {
          return m.reply(`⚠️ Identitasmu (nomor WhatsApp) akan dikirim ke penerima menfess #${t.id} dan tidak bisa dibatalkan.\n\nLanjut: *${usedPrefix}ungkapmenfess ${t.id} ya*`)
      }
      await conn.sendMessage(t.d.to, { text: `🔓 *PENGUNGKAPAN* · #${t.id}\n\nPengirim menfess ini membuka identitasnya:\nwa.me/${m.sender.split('@')[0]}` })
          .catch(() => { throw 'Gagal mengirim, penerima tidak bisa dihubungi.' })
      t.d.terungkap = true
      global.db.kaguya = k
      return m.reply('✅ Identitasmu sudah diberikan ke penerima.')
  }

  handler.help = ['ungkapmenfess ID ya']
  handler.tags = ['menfess']
  handler.command = ['ungkapmenfess', 'reveal']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'menfess' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("menfess/ungkapmenfess", feature)

let handler = (m, ctx) => rbRun("menfess/ungkapmenfess", m, ctx)

handler.command = ['ungkapmenfess', 'reveal']
handler.help = ['ungkapmenfess ID ya']
handler.tags = ['menfess']

export default handler
