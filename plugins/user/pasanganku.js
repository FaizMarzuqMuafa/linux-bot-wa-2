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
import { adapt, getCouple, statusOf, formatDuration, loveBar, say, tag, fmt, LAMAR_RULES, LEVELS } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, usedPrefix }) => {
    const c = getCouple(m)
    if (!c) return m.reply('💔 Kamu belum mempunyai pasangan.\nCari dulu dengan ' + usedPrefix + 'tembak @tag')

    const { rec } = c
    const lv = statusOf(rec)
    const nextKey = Object.keys(LAMAR_RULES).find(k => LAMAR_RULES[k].from === rec.status)
    const next = nextKey
      ? `${LEVELS[nextKey].icon} ${LEVELS[nextKey].label}: butuh ${fmt(LAMAR_RULES[nextKey].love)} LP + ${fmt(LAMAR_RULES[nextKey].cost)} 💰 (${usedPrefix}lamar)`
      : '👑 Level maksimal'

    say(conn, m,
  `╭──〔 PASANGANKU 〕
│
├ 👤 Kamu
│ ${tag(m.sender)}
│
├ ❤️ Pasangan
│ ${tag(c.partner)}
│
├ ${lv.icon} Status
│ ${lv.label} (bonus x${lv.mult})
│
├ ⏳ Durasi
│ ${formatDuration(Date.now() - c.since)}
│
├ Love Point
│ ${fmt(rec.love)}  ${loveBar(rec.love)}
│
├ 🐷 Tabungan Bersama
│ ${fmt(rec.tabungan)} 💰
│
├ 🎯 Level berikutnya
│ ${next}
│
╰────────────`,
      [m.sender, c.partner])
  }

  handler.help = ['pasanganku']
  handler.tags = ['user']
  handler.command = ['pasanganku']
  handler.group = true
  handler.exp = 0

  const rbPlugin = adapt(handler, { category: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/pasanganku", feature)

let handler = (m, ctx) => rbRun("user/pasanganku", m, ctx)

handler.command = ['pasanganku']
handler.help = ['pasanganku']
handler.tags = ['user']
handler.group = true

export default handler
