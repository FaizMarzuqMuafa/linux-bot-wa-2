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
import { cfg, store, menfessBalas } from '../../lib/core/global-features.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async () => false

  handler.before = async (m, { conn }) => {
      if (m.isGroup || m.fromMe) return false
      const qid = m.quoted?.id
      if (!qid) return false
      const k = store()
      const tid = k.menfessMsg[qid]
      const d = tid && k.menfess[tid]
      if (!d) return false
      if (!cfg('menfess').on) return false
      const pesan = String(m.text || '').trim()
      if (!pesan || /^[!#./$]\w/.test(pesan)) return false
      const user = global.db.data.users[m.sender]
      const r = await menfessBalas(conn, { jid: m.sender, user, id: tid, d, pesan })
      await m.reply(r.msg)
      return true
  }

  handler.help = []
  handler.tags = ['menfess']
  handler.command = ['menfess_auto']
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'menfess', customPrefix: /^[\s\S]+$/ })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("menfess/menfess_auto", feature)

let handler = (m, ctx) => rbRun("menfess/menfess_auto", m, ctx)

handler.command = ['menfess_auto']
handler.help = []
handler.tags = ['menfess']
handler.customPrefix = {  }

export default handler
