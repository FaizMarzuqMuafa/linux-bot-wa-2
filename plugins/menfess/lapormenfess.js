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
import { store, menfessCari, menfessLapor } from '../../lib/core/global-features.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, text, usedPrefix }) => {
      const k = store()
      let alasan = String(text || '').trim()
      let id = ''
      const mt = alasan.match(/^([A-Za-z0-9]{5})(?:\s+([\s\S]*))?$/)
      if (mt && k.menfess[mt[1].toUpperCase()]) { id = mt[1].toUpperCase(); alasan = (mt[2] || '').trim() }
      const t = menfessCari(k, m.sender, { id, quotedId: m.quoted?.id })
      if (!t || t.d.to !== m.sender) return m.reply(`Pakai: *reply* pesan menfess lalu ketik *${usedPrefix}lapormenfess alasan*, atau *${usedPrefix}lapormenfess ID alasan*.`)
      const r = await menfessLapor(conn, { jid: m.sender, id: t.id, d: t.d, alasan: alasan.slice(0, 200) })
      return m.reply((r.ok ? '🚨 ' : '') + r.msg)
  }

  handler.help = ['lapormenfess [ID] alasan']
  handler.tags = ['menfess']
  handler.command = ['lapormenfess', 'reportmenfess']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'menfess' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("menfess/lapormenfess", feature)

let handler = (m, ctx) => rbRun("menfess/lapormenfess", m, ctx)

handler.command = ['lapormenfess', 'reportmenfess']
handler.help = ['lapormenfess [ID] alasan']
handler.tags = ['menfess']

export default handler
