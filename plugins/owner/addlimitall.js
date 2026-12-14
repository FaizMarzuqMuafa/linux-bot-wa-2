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
import { rpgStore } from '../../lib/core/plugin-engine.js'
import { saveDB } from '../../lib/core/runtime.js'
import { parseCount, fmtNum } from '../../lib/features/owner/owner-tools.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { text, prefix, reply }) => {
      const amount = parseCount(String(text || '').trim().split(/\s+/)[0])
      if (!amount) return reply(`*▢ ADD LIMIT ALL*\n${prefix}addlimitall 10\n\nMenambah limit ke semua user terdaftar.`)
      const users = Object.values(rpgStore().users)
      let done = 0
      for (const u of users) {
          if (!u || typeof u !== 'object') continue
          u.limit = Math.min(1e15, (Number(u.limit) || 0) + amount)
          done++
      }
      saveDB(global.db)
      return reply(`🎫 *LIMIT DITAMBAH*\n\nJumlah  : +${fmtNum(amount)}\nPenerima : ${fmtNum(done)} user`)
  }

  handler.command = ['addlimitall', 'addenergiall', 'addenergianall', 'bonusenergiall']
  handler.help = ['addlimitall <jumlah>']
  handler.tags = ['owner']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/addlimitall", feature)

let handler = (m, ctx) => rbRun("owner/addlimitall", m, ctx)

handler.command = ['addlimitall', 'addenergiall', 'addenergianall', 'bonusenergiall']
handler.help = ['addlimitall <jumlah>']
handler.tags = ['owner']
handler.owner = true

export default handler
