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
import { adapt } from '../../lib/core/plugin-engine.js'
import { xpRange } from '../../lib/features/games/rpg/rpg-system.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn }) => {
    let user = global.db.data.users[m.sender]
    let { min, max } = xpRange(user.level)
    let next = max - user.exp

    m.reply(`
📊 Level Info
🆙 Level: *${user.level}*
XP: *${user.exp} / ${max}*
➡️ Menuju level ${user.level + 1}: *${next} XP lagi*
`.trim())
  }

  handler.help = ['ceklevel']
  handler.tags = ['rpg']
  handler.command = ['ceklevel']

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/ceklevel", feature)

let handler = (m, ctx) => rbRun("rpg/ceklevel", m, ctx)

handler.command = ['ceklevel']
handler.help = ['ceklevel']
handler.tags = ['rpg']

export default handler
