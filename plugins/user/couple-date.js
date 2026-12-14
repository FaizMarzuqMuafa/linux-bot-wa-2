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
import { adapt, getCouple, rpgUser, partnerJid, statusOf, say, tag, fmt, rand, formatRemaining, DATE_COOLDOWN, MS } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn }) => {
    const c = getCouple(m)
    if (!c) return m.reply('💔 Kamu belum punya pasangan.')
    const { rec } = c
    const now = Date.now()

    const last = rec.date[c.meNum] || 0
    if (now - last < DATE_COOLDOWN)
      return m.reply(`⏳ Kamu sudah claim.\nCoba lagi dalam ${formatRemaining(DATE_COOLDOWN - (now - last))}`)

    const lv = statusOf(rec)
    const money = Math.round(rand(500, 1500) * lv.mult)
    const exp = Math.round(60 * lv.mult)
    const love = Math.round(20 * lv.mult)

    const user = rpgUser(m.sender)
    user.money += money
    user.exp = (Number(user.exp) || 0) + exp
    rec.love += love
    rec.date[c.meNum] = now

    let text =
  `💑 *DATE CLAIM*

${tag(m.sender)} ✕ ${tag(c.partner)}
${lv.icon} ${lv.label} (x${lv.mult})

💰 +${fmt(money)} +${exp} EXP +${love} LP`

    const theirLast = rec.date[c.pNum] || 0
    if (theirLast && now - theirLast < MS.DAY && rec.comboAt !== theirLast) {
      rec.comboAt = theirLast
      const bonus = money
      const pJid = await partnerJid(conn, c)
      rpgUser(m.sender).money += bonus
      rpgUser(pJid).money += bonus
      rec.love += 30
      text += `\n\n🔥 *COMBO!* Kalian berdua claim hari ini\n💰 +${fmt(bonus)} untuk masing-masing & +30 LP`
    } else {
      text += `\n\n💡 Kalau ${tag(c.partner)} juga claim dalam 24 jam, kalian dapat *bonus combo*!`
    }

    say(conn, m, text, [m.sender, c.partner])
  }

  handler.help = ['couple-date']
  handler.tags = ['user']
  handler.command = ['couple-date']
  handler.group = true
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/couple-date", feature)

let handler = (m, ctx) => rbRun("user/couple-date", m, ctx)

handler.command = ['couple-date']
handler.help = ['couple-date']
handler.tags = ['user']
handler.group = true

export default handler
