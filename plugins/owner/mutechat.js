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
import { chatTarget, numOf, parseSpan, fmtSpan } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, text, prefix, reply }) => {
      const tokens = String(text || '').trim().split(/\s+/).filter(Boolean)
      const head = (tokens[0] || '').toLowerCase()
      const open = ['buka', 'unmute'].includes(head)
      const rest = open ? tokens.slice(1) : tokens
      const span = rest.map(t => parseSpan(t)).find(Boolean)
      const forever = rest.some(t => /^(selamanya|forever|perm)$/i.test(t))
      const target = await chatTarget(sock, m, rest.filter(t => !parseSpan(t) && !/^(selamanya|forever|perm)$/i.test(t)).join(' '))
      if (!target) return reply(`*▢ MUTE CHAT*\n${prefix}mutechat 628xxx [8h|1d|selamanya]\n${prefix}mutechat (di private chat / reply pesan)\n${prefix}mutechat buka 628xxx`)
      const value = open ? null : forever ? -1 : Date.now() + (span || 8 * 36e5)
      try {
          await sock.chatModify({ mute: value }, target)
          return reply(open ? `🔊 Chat ${numOf(target)} di-unmute.` : `🔇 Chat ${numOf(target)} di-mute ${forever ? 'selamanya' : `selama ${fmtSpan(span || 8 * 36e5)}`}.`)
      } catch (e) {
          return reply(`Gagal: ${e?.message || e}`)
      }
  }

  handler.command = ['mutechat']
  handler.help = ['mutechat <nomor> [durasi]', 'mutechat buka <nomor>']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/mutechat", feature)

let handler = (m, ctx) => rbRun("owner/mutechat", m, ctx)

handler.command = ['mutechat']
handler.help = ['mutechat <nomor> [durasi]', 'mutechat buka <nomor>']
handler.tags = ['owner']
handler.owner = true

export default handler
