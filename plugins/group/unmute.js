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
import { getMeta, resolveTargets, memberId, waError } from '../../lib/platform/whatsapp/client.js'
import { memberIds, delMute, clearMute } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { sock, text = '', jid, reply, example }) => {
      try {
          if (text.trim().toLowerCase() === 'all') {
              const n = clearMute(jid)
              return reply(n ? `✅ ${n} member di-unmute.` : 'Tidak ada member yang di-mute.')
          }
          const meta = await getMeta(sock, jid, true)
          const done = []
          for (const p of resolveTargets(m, text, meta)) if (delMute(jid, memberIds(p))) done.push(p.id)
          for (const n of String(text).match(/\d{8,15}/g) || []) if (delMute(jid, [n.replace(/^0/, '62')])) done.push(`${n}@s.whatsapp.net`)
          if (!done.length) return example('@user  |  all  (atau reply pesannya)')
          return reply(done.map(j => `-▢ @${memberId(j)} di-unmute`).join('\n'), { mentions: done })
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['unmute']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/unmute", feature)

let handler = (m, ctx) => rbRun("group/unmute", m, ctx)

handler.command = ['unmute']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
