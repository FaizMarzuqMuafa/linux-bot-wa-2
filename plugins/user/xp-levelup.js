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
import { adapt, canLevelUp, xpRange } from '../../lib/core/plugin-engine.js'
import { sukses, info } from '../../lib/security/access-control.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn }) => {
    const nama = conn.getName(m.sender)
    const user = global.db.data.users[m.sender]
    const { min, xp, max } = xpRange(user.level, global.multiplier)

    if (!canLevelUp(user.level, user.exp, global.multiplier)) {
      return m.reply(info(`Level ${nama} : ${user.level}  (${user.exp - min}/${xp})\n Kurang *${max - user.exp} EXP* lagi!`))
    }

    const levelLama = user.level
    while (canLevelUp(user.level, user.exp, global.multiplier)) user.level++

    m.reply(sukses(`*${nama} Level Up!*\nLevel ${levelLama} ➜ ${user.level}`))
  }

  handler.help = ['xp-levelup']
  handler.tags = ['user']
  handler.command = ['xp-levelup']

  const rbPlugin = adapt(handler, { category: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/xp-levelup", feature)

let handler = (m, ctx) => rbRun("user/xp-levelup", m, ctx)

handler.command = ['xp-levelup']
handler.help = ['xp-levelup']
handler.tags = ['user']

export default handler
