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
import { memberIds, resolveIds, getWarn, warnLimit } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, ctx) => {
      const { sock, text = '', jid, sender, reply } = ctx
      const limit = warnLimit(jid)

      try {
          const meta = await getMeta(sock, jid)
          const found = resolveTargets(m, text, meta)[0]
          const ids = found ? memberIds(found) : await resolveIds(sock, [sender, m.key.participantAlt, m.key.participantPn], meta)
          const who = found ? found.id : sender
          const w = getWarn(jid, ids)
          const lines = [`@${memberId(who)}: *${w?.count || 0}/${limit}* peringatan`]
          if (w?.reasons?.length) lines.push('', ...w.reasons.map(r => `-▢ ${r}`))
          return reply(lines.join('\n'), { mentions: [who] })
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['cekwarn']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/cekwarn", feature)

let handler = (m, ctx) => rbRun("group/cekwarn", m, ctx)

handler.command = ['cekwarn']
handler.tags = ['group']
handler.group = true

export default handler
