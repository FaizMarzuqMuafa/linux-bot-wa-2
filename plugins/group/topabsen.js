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
import { groupData, rememberSock } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { sock, jid, reply }) => {
      rememberSock(sock)
      const g = (groupData(jid).absen ||= {})

      const top = Object.entries(g).sort((a, b) => b[1].streak - a[1].streak || b[1].total - a[1].total).slice(0, 10)
      if (!top.length) return reply('Belum ada yang absen di grup ini. Mulai dengan .absen')
      return reply(`📅 *TOP STREAK ABSEN*\n\n${top.map(([id, u], i) => `${i + 1}. @${id} — 🔥 ${u.streak} hari (total ${u.total}x)`).join('\n')}`, { mentions: top.map(([, u]) => u.jid) })
  }

  handler.command = ['topabsen']
  handler.help = ['topabsen']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/topabsen", feature)

let handler = (m, ctx) => rbRun("group/topabsen", m, ctx)

handler.command = ['topabsen']
handler.help = ['topabsen']
handler.tags = ['group']
handler.group = true

export default handler
