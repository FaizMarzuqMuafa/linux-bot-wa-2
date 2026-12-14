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
import { getMeta, resolveTargets, botMember, botIsAdmin, memberId, waError } from '../../lib/platform/whatsapp/client.js'
import { memberIds, addMute, parseDuration, formatRemaining } from '../../lib/security/access-control.js'
import { isOwnerMember } from '../../lib/features/group/commands/owner-member.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { sock, text = '', jid, reply, example }) => {
      try {
          const meta = await getMeta(sock, jid, true)
          const me = botMember(sock, meta)
          const found = resolveTargets(m, text, meta)
          if (!found.length) return example('@user [30m|1h|2d]  (atau reply pesannya)')

          const dur = text.split(/\s+/).map(parseDuration).find(Boolean)
          const ms = dur?.ms ?? null

          const ok = [], skip = []
          for (const p of found) {
              if (p.id === me?.id) skip.push(`@${memberId(p.id)} (bot sendiri)`)
              else if (p.admin) skip.push(`@${memberId(p.id)} (admin tidak bisa di-mute)`)
              else if (await isOwnerMember(sock, p)) skip.push(`@${memberId(p.id)} (owner)`)
              else { addMute(jid, memberIds(p), p.id, ms); ok.push(p) }
          }

          const lines = [
              ...ok.map(p => `-▢ @${memberId(p.id)} di-mute${ms ? ` selama ${formatRemaining(Date.now() + ms)}` : ''}`),
              ...skip.map(s => `-▢ ${s}`)
          ]
          if (ok.length && !botIsAdmin(sock, meta)) lines.push('', '⚠️ Bot belum jadi admin, pesan mereka belum bisa dihapus. Jadikan bot admin dulu.')
          return reply(lines.join('\n'), { mentions: found.map(p => p.id) })
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['mute']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/mute", feature)

let handler = (m, ctx) => rbRun("group/mute", m, ctx)

handler.command = ['mute']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
