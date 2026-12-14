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
import { groupData, peekGroup, save, num, rupiah, addMoney, rememberSock } from '../../lib/features/group/group-social.js'
import { levelOf } from '../../lib/features/group/commands/xpchat-core.js'

const feature = async ({ rbG, rbLib }) => {
  const COOLDOWN = 45_000
  const cd = new Map()

  let handler = async (m, { sock, text, command, prefix, jid, reply, isAdmin, isOwner }) => {
      rememberSock(sock)
      if (!command) {
          const g = peekGroup(jid)?.xp
          if (!g?.on || m.fromMe) return false
          const me = num(m.sender)
          const now = Date.now()
          if (now - (cd.get(jid + me) || 0) < COOLDOWN) return false
          cd.set(jid + me, now)
          const u = (g.users[me] ||= { xp: 0, level: 0, name: m.pushName || me, jid: m.sender })
          u.name = m.pushName || u.name
          u.xp += 5 + Math.floor(Math.random() * 11)
          const lvl = levelOf(u.xp)
          save()
          if (lvl > u.level) {
              u.level = lvl
              const reward = lvl * 500
              await addMoney(sock, m.sender, m.pushName, reward).catch(() => null)
              await sock.sendMessage(jid, { text: `🎊 *LEVEL UP!*\n@${me} naik ke *level ${lvl}* di grup ini!\n💰 Hadiah: ${rupiah(reward)}`, mentions: [m.sender] }).catch(() => null)
              save()
          }
          return false
      }

      const g = (groupData(jid).xp ||= { on: false, users: {} })

      if (!isAdmin && !isOwner) return reply(global.mess.admin)
      const v = String(text).trim().toLowerCase()
      if (!['on', 'off'].includes(v)) return reply(`XP chat: *${g.on ? 'AKTIF' : 'MATI'}*\nUbah: ${prefix}xpchat on / off`)
      g.on = v === 'on'; save()
      return reply(`XP chat grup ini *${g.on ? 'diaktifkan ✅' : 'dimatikan'}*.`)
  }

  handler.command = ['xpchat']
  handler.customPrefix = /[\s\S]/
  handler.help = ['xpchat']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/xpchat", feature)

let handler = (m, ctx) => rbRun("group/xpchat", m, ctx)

handler.command = ['xpchat']
handler.help = ['xpchat']
handler.tags = ['group']
handler.group = true
handler.customPrefix = {  }

export default handler
