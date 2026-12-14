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
import { memberIds, resetWarn } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, ctx) => {
      const { sock, text = '', jid, isAdmin, isOwner, reply, example } = ctx

      try {
          if (!isAdmin && !isOwner) return reply(global.mess.admin)

          if (text.trim().toLowerCase() === 'all') {
              return reply(resetWarn(jid) ? '✅ Semua peringatan di grup ini dihapus.' : 'Tidak ada peringatan untuk dihapus.')
          }

          const meta = await getMeta(sock, jid, true)
          const found = resolveTargets(m, text, meta)
          if (!found.length) return example('@user  |  all')

          const lines = found.map(p => `-▢ @${memberId(p.id)} ${resetWarn(jid, memberIds(p)) ? 'peringatan dihapus' : 'tidak punya peringatan'}`)
          return reply(lines.join('\n'), { mentions: found.map(p => p.id) })
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['resetwarn']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/resetwarn", feature)

let handler = (m, ctx) => rbRun("group/resetwarn", m, ctx)

handler.command = ['resetwarn']
handler.tags = ['group']
handler.group = true

export default handler
