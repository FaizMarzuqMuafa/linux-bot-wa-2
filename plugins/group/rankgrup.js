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
import { levelOf } from '../../lib/features/group/commands/xpchat-core.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { sock, prefix, jid, reply }) => {
      rememberSock(sock)
      const g = (groupData(jid).xp ||= { on: false, users: {} })

      if (!g.on) return reply(`XP chat belum aktif di grup ini. Admin bisa menyalakan dengan ${prefix}xpchat on`)

      const top = Object.entries(g.users).sort((a, b) => b[1].xp - a[1].xp).slice(0, 10)
      if (!top.length) return reply('Belum ada data. Ayo ngobrol!')
      const medal = ['🥇', '🥈', '🥉']
      return reply(`🏆 *TOP AKTIF GRUP*\n\n${top.map(([id, u], i) => `${medal[i] || `${i + 1}.`} @${id} — Lv ${levelOf(u.xp)} • ${u.xp} XP`).join('\n')}`, { mentions: top.map(([, u]) => u.jid) })
  }

  handler.command = ['rankgrup']
  handler.help = ['rankgrup']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/rankgrup", feature)

let handler = (m, ctx) => rbRun("group/rankgrup", m, ctx)

handler.command = ['rankgrup']
handler.help = ['rankgrup']
handler.tags = ['group']
handler.group = true

export default handler
