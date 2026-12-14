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

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn, args }) => {
      let user = global.db.data.users[m.sender]
      let e = global.rpg.emoticon

      let count = parseInt(args[0])
      if (isNaN(count)) count = 1

      if (user.potion < count)
          return m.reply(`${e('potion')} Potion kamu tidak cukup`)

      if (user.health >= 100)
          return m.reply(`${e('health')} Health kamu sudah penuh`)

      user.potion -= count
      user.health += 20 * count

      if (user.health > 100) user.health = 100

      m.reply(`
${e('health')} *HEAL BERHASIL*

${e('potion')} Potion dipakai : ${count}
${e('health')} Health sekarang : ${user.health}
`.trim())
  }

  handler.help = ['rpg-heal']
  handler.tags = ['rpg']
  handler.command = ['rpg-heal']
  handler.group = true

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpg-heal", feature)

let handler = (m, ctx) => rbRun("rpg/rpg-heal", m, ctx)

handler.command = ['rpg-heal']
handler.help = ['rpg-heal']
handler.tags = ['rpg']
handler.group = true

export default handler
