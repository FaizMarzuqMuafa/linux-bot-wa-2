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
import { waError } from '../../lib/platform/whatsapp/client.js'
import { listWarn, warnLimit } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, ctx) => {
      const { jid, isAdmin, isOwner, reply } = ctx
      const limit = warnLimit(jid)

      try {
          if (!isAdmin && !isOwner) return reply(global.mess.admin)

          const rows = listWarn(jid)
          if (!rows.length) return reply('Belum ada member yang punya peringatan.')
          return reply(`*▢ DAFTAR WARN* (batas ${limit})\n${rows.map(e => `-▢ @${e.label} : ${e.count}/${limit}`).join('\n')}`, { mentions: rows.map(e => e.jid).filter(Boolean) })
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['listwarn']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/listwarn", feature)

let handler = (m, ctx) => rbRun("group/listwarn", m, ctx)

handler.command = ['listwarn']
handler.tags = ['group']
handler.group = true

export default handler
