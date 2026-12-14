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
import { cfg, store, menfessCari, menfessBalas } from '../../lib/core/global-features.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, text, usedPrefix }) => {
      const c = cfg('menfess')
      const k = store()
      if (!c.on) return m.reply('Fitur menfess sedang dimatikan.')
      if (m.isGroup) return m.reply(global.mess.private)

      let pesan = String(text || '').trim()
      let id = ''
      const mt = pesan.match(/^([A-Za-z0-9]{5})\s*[|\s]\s*([\s\S]+)$/)
      if (mt && k.menfess[mt[1].toUpperCase()]) { id = mt[1].toUpperCase(); pesan = mt[2].trim() }
      if (!pesan) return m.reply(`Format: *${usedPrefix}balas pesanmu*\n\nCara termudah: *reply* pesan menfess, lalu ketik pesan balasanmu (tanpa perintah juga bisa).\nTanpa reply, balasan dikirim ke menfess terbaru.`)

      const t = menfessCari(k, m.sender, { id, quotedId: m.quoted?.id })
      if (!t) return m.reply('🍅 Tidak ada menfess aktif untuk dibalas.')
      const user = global.db.data.users[m.sender]
      const r = await menfessBalas(conn, { jid: m.sender, user, id: t.id, d: t.d, pesan, prefix: usedPrefix })
      return m.reply(r.msg)
  }

  handler.help = ['balas pesan']
  handler.tags = ['menfess']
  handler.command = ['balas', 'balasmenfess', 'bm']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'menfess' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("menfess/balas", feature)

let handler = (m, ctx) => rbRun("menfess/balas", m, ctx)

handler.command = ['balas', 'balasmenfess', 'bm']
handler.help = ['balas pesan']
handler.tags = ['menfess']

export default handler
