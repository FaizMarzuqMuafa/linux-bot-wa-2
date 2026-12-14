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
import { rpgStore, makeDefaultUser, toPN, xpRange } from '../../lib/core/plugin-engine.js'
import { saveDB } from '../../lib/core/runtime.js'
import { targetJid, parseCount, fmtNum, numOf } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  const split = (text) => {
      const tokens = String(text || '').trim().split(/\s+/).filter(Boolean)
      const amount = tokens.map(t => (/^\d{8,}$/.test(t) ? null : parseCount(t))).find(v => v !== null && v !== undefined)
      return { amount, rest: tokens.filter(t => !t.startsWith('@') && parseCount(t) !== amount).join(' ') }
  }

  const userOf = async (sock, m, rest) => {
      const jid = (await targetJid(sock, m, rest)) || (await toPN(sock, m.sender))
      const users = rpgStore().users
      return { jid, user: (users[jid] ||= makeDefaultUser(numOf(jid))) }
  }

  let handler = async (m, { sock, text, prefix, reply }) => {
      const { amount, rest } = split(text)
      if (!amount) return reply(`*▢ DEL EXP*\n${prefix}delexp 500\n${prefix}delexp 1000 @user\n${prefix}delexp 1k 628xxx`)
      const { jid, user } = await userOf(sock, m, rest)
      const before = Math.max(0, Number(user.exp) || 0)
      user.exp = Math.max(0, before - amount)
      saveDB(global.db)
      return reply(`✅ *EXP DIKURANGI*\n\nUser    : @${numOf(jid)}\nSebelum : ${fmtNum(before)}\nSesudah : ${fmtNum(user.exp)}`, { mentions: [jid] })
  }

  handler.command = ['delexp', 'kurangexp', 'removeexp', 'delxp']
  handler.help = ['delexp <jumlah> [@user]']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/delexp", feature)

let handler = (m, ctx) => rbRun("owner/delexp", m, ctx)

handler.command = ['delexp', 'kurangexp', 'removeexp', 'delxp']
handler.help = ['delexp <jumlah> [@user]']
handler.tags = ['owner']
handler.owner = true

export default handler
