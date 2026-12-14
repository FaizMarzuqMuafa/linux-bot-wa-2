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
import { chatTarget, numOf } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const tokens = String(text || '').trim().split(/\s+/).filter(Boolean)
      const open = ['buka', 'unpin'].includes((tokens[0] || '').toLowerCase())
      const target = await chatTarget(sock, m, open ? tokens.slice(1).join(' ') : text)
      if (!target) return reply(`*▢ PIN CHAT*\n${prefix}pinchat 628xxx\n${prefix}pinchat (di private chat / reply pesan)\n${prefix}pinchat buka 628xxx`)
      try {
          await sock.chatModify({ pin: !open }, target)
          return reply(open ? `📍 Pin chat ${numOf(target)} dilepas.` : `📌 Chat ${numOf(target)} di-pin.`)
      } catch (e) {
          return reply(`Gagal: ${e?.message || e}`)
      }
  }

  handler.command = ['pinchat']
  handler.help = ['pinchat <nomor/reply>', 'pinchat buka <nomor>']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/pinchat", feature)

let handler = (m, ctx) => rbRun("owner/pinchat", m, ctx)

handler.command = ['pinchat']
handler.help = ['pinchat <nomor/reply>', 'pinchat buka <nomor>']
handler.tags = ['owner']
handler.owner = true

export default handler
