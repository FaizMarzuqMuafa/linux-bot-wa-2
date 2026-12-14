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
import { groupData, num, rememberSock } from '../../lib/features/group/group-social.js'
import { levelOf, needFor, bar } from '../../lib/features/group/commands/xpchat-core.js'

const feature = async ({ rbG, rbLib }) => {

  let handler = async (m, { sock, prefix, jid, reply }) => {
      rememberSock(sock)
      const g = (groupData(jid).xp ||= { on: false, users: {} })

      if (!g.on) return reply(`XP chat belum aktif di grup ini. Admin bisa menyalakan dengan ${prefix}xpchat on`)

      const me = num(m.sender)
      const u = g.users[me]
      if (!u) return reply('Kamu belum punya XP. Ngobrol dulu di grup ya 💬')
      const lvl = levelOf(u.xp), lo = needFor(lvl), hi = needFor(lvl + 1)
      const rank = Object.values(g.users).sort((a, b) => b.xp - a.xp).findIndex(x => x === u) + 1
      return reply(`╭─▣「 *LEVEL GRUP* 」▣─╮\n┃ 👤 @${me}\n┃ 🏅 Level : ${lvl}\n┃ ✨ XP    : ${u.xp}\n┃ 🏆 Rank  : #${rank}\n╰─────────────➤\n${bar(u.xp - lo, hi - lo)} ${u.xp - lo}/${hi - lo}\n_${hi - u.xp} XP lagi menuju level ${lvl + 1}_`, { mentions: [m.sender] })
  }

  handler.command = ['levelgrup']
  handler.help = ['levelgrup']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/levelgrup", feature)

let handler = (m, ctx) => rbRun("group/levelgrup", m, ctx)

handler.command = ['levelgrup']
handler.help = ['levelgrup']
handler.tags = ['group']
handler.group = true

export default handler
