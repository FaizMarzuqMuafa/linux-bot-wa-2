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
import { groupData, save, num, rupiah, wibDate, dayDiff, addMoney, rememberSock } from '../../lib/features/group/group-social.js'

const feature = async ({ rbG, rbLib }) => {
  const BONUS = { 7: 10_000, 14: 25_000, 30: 75_000, 60: 150_000, 100: 300_000, 200: 750_000, 365: 2_000_000 }
  const base = (s) => Math.min(1000 + s * 200, 5000)

  let handler = async (m, { sock, jid, reply }) => {
      rememberSock(sock)
      const g = (groupData(jid).absen ||= {})
      const me = num(m.sender)

      const today = wibDate()
      const u = (g[me] ||= { streak: 0, total: 0, last: null, best: 0, jid: m.sender })
      u.jid = m.sender
      if (u.last === today) return reply(`Kamu sudah absen hari ini ✅\n🔥 Streak: ${u.streak} hari`)

      u.streak = u.last && dayDiff(u.last, today) === 1 ? u.streak + 1 : 1
      u.last = today
      u.total++
      u.best = Math.max(u.best, u.streak)

      const reward = base(u.streak)
      const bonus = BONUS[u.streak] || 0
      await addMoney(sock, m.sender, m.pushName, reward + bonus)
      save()

      const nextMs = Object.keys(BONUS).map(Number).find(d => d > u.streak)
      return reply(`╭─▣「 *ABSEN HARIAN* 」▣─╮\n┃ 👤 @${me}\n┃ 🔥 Streak : ${u.streak} hari\n┃ 🏅 Terbaik: ${u.best} hari\n┃ 📆 Total  : ${u.total}x\n╰─────────────➤\n💰 Hadiah: ${rupiah(reward)}${bonus ? `\n🎉 *BONUS HARI KE-${u.streak}*: +${rupiah(bonus)}` : ''}${nextMs ? `\n\n_Bonus berikutnya di hari ke-${nextMs} (${nextMs - u.streak} hari lagi)_` : ''}`, { mentions: [m.sender] })
  }

  handler.command = ['absen']
  handler.help = ['absen']
  handler.tags = ['group']
  handler.group = true

  handler.native = true
  return handler
}

rbRegister("group/absen", feature)

let handler = (m, ctx) => rbRun("group/absen", m, ctx)

handler.command = ['absen']
handler.help = ['absen']
handler.tags = ['group']
handler.group = true

export default handler
