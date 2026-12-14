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
import { memberId, waError } from '../../lib/platform/whatsapp/client.js'
import { listMute, formatRemaining } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { jid, reply }) => {
      try {
          const rows = listMute(jid)
          if (!rows.length) return reply('Tidak ada member yang di-mute.')
          return reply(`*▢ DAFTAR MUTE* (${rows.length})\n${rows.map(e => `-▢ @${memberId(e.jid || e.ids[0])} (${e.until ? 'sisa ' + formatRemaining(e.until) : 'permanen'})`).join('\n')}`, { mentions: rows.map(e => e.jid).filter(Boolean) })
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['listmute']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/listmute", feature)

let handler = (m, ctx) => rbRun("group/listmute", m, ctx)

handler.command = ['listmute']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
