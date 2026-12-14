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

const feature = async ({ rbG, rbLib }) => {
  const EPHEMERAL = { off: 0, '1d': 86400, '7d': 604800, '90d': 7776000 }

  let handler = async (m, { sock, text, jid, reply, example, isAdmin, isOwner }) => {
      if (!isAdmin && !isOwner) return reply(global.mess.admin)
      try {
          const value = EPHEMERAL[(text || '').trim().toLowerCase()]
          if (value === undefined) return example('1d | 7d | 90d | off')
          await sock.groupToggleEphemeral(jid, value)
          return reply(value ? `Pesan sementara aktif (${text.trim().toLowerCase()}).` : 'Pesan sementara dimatikan.')
      } catch (e) {
          return reply(`[ ! ] ${waError(e)}`)
      }
  }

  handler.command = ['ephemeral']
  handler.tags = ['group']
  handler.group = true
  handler.admin = true

  handler.native = true
  return handler
}

rbRegister("group/ephemeral", feature)

let handler = (m, ctx) => rbRun("group/ephemeral", m, ctx)

handler.command = ['ephemeral']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
