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
import { getMeta } from '../../lib/platform/whatsapp/client.js'
import { addPremium, delPremium, memberIds, parseDuration } from '../../lib/security/access-control.js'
import { numOf } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { sock, jid, reply }) => {
      if (!m.isGroup) return reply(global.mess.group)
      const meta = await getMeta(sock, jid).catch(() => null)
      if (!meta?.participants?.length) return reply('Gagal mengambil daftar member grup.')
      let removed = 0
      for (const p of meta.participants) {
          const ids = memberIds(p)
          if (ids.length && delPremium(ids)) removed++
      }
      return reply(`🗑️ *PREMIUM DICABUT*\n\nGrup    : ${meta.subject}\nDicabut : ${removed} member`)
  }

  handler.command = ['delpremall', 'delpremiumall', 'removepremall']
  handler.help = ['delpremall']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/delpremall", feature)

let handler = (m, ctx) => rbRun("owner/delpremall", m, ctx)

handler.command = ['delpremall', 'delpremiumall', 'removepremall']
handler.help = ['delpremall']
handler.tags = ['owner']
handler.owner = true

export default handler
