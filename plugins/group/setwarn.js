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
import { warnLimit, setWarnLimit } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, ctx) => {
      const { text = '', jid, isAdmin, isOwner, reply } = ctx
      const limit = warnLimit(jid)

      try {
          if (!isAdmin && !isOwner) return reply(global.mess.admin)

          const n = parseInt(text, 10)
          if (!Number.isInteger(n) || n < 1 || n > 20) return reply(`Batas peringatan saat ini: *${limit}*\nUbah dengan ${ctx.prefix || '.'}setwarn <1-20>`)
          setWarnLimit(jid, n)
          return reply(`✅ Batas peringatan diubah menjadi *${n}*.`)
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['setwarn']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/setwarn", feature)

let handler = (m, ctx) => rbRun("group/setwarn", m, ctx)

handler.command = ['setwarn']
handler.tags = ['group']
handler.group = true

export default handler
