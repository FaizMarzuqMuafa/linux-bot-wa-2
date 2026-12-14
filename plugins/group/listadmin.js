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
import { getMeta, memberId } from '../../lib/platform/whatsapp/client.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { sock, jid, reply }) => {
      const meta = await getMeta(sock, jid, true)

      const admins = meta.participants.filter(p => p.admin)
      const lines = admins.map(p => `-▢ @${memberId(p.id)}${p.admin === 'superadmin' ? ' 👑' : ''}`)
      return reply(`*▢ ADMIN GRUP* (${admins.length})\n${lines.join('\n')}`, { mentions: admins.map(p => p.id) })
  }

  handler.command = ['listadmin']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/listadmin", feature)

let handler = (m, ctx) => rbRun("group/listadmin", m, ctx)

handler.command = ['listadmin']
handler.tags = ['group']
handler.group = true

export default handler
