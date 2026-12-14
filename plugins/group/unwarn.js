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
import { memberIds, removeWarn, warnLimit } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, ctx) => {
      const { sock, text = '', jid, isAdmin, isOwner, reply, example } = ctx
      const limit = warnLimit(jid)

      try {
          if (!isAdmin && !isOwner) return reply(global.mess.admin)

          const meta = await getMeta(sock, jid, true)
          const found = resolveTargets(m, text, meta)
          if (!found.length) return example('@user  (atau reply pesannya)')

          const lines = found.map(p => {
              const left = removeWarn(jid, memberIds(p))
              return `-▢ @${memberId(p.id)} ${left === null ? 'tidak punya peringatan' : `sekarang ${left}/${limit}`}`
          })
          return reply(lines.join('\n'), { mentions: found.map(p => p.id) })
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['unwarn']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/unwarn", feature)

let handler = (m, ctx) => rbRun("group/unwarn", m, ctx)

handler.command = ['unwarn']
handler.tags = ['group']
handler.group = true

export default handler
