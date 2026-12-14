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
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmdItemuse = rpgCmd(["itemuse"], async (A) => {
      const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (!text) return reply(`Gunakan: *itemuse ramuan*`)

                let user = rpgDb[sender]
                let i = user.inv.indexOf(text)
                if (i === -1) return reply(`Item tidak ditemukan.`)

                if (text === 'ramuan') {
                  user.hp = Math.min(user.hp + 50, 100)
                  user.inv.splice(i, 1)
                  saveRpg()
                  reply(`🧪 Kamu meminum ramuan. HP-mu pulih jadi ${user.hp}`)
                  break
                }

                reply(`Item *${text}* tidak bisa digunakan.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdItemuse, 'itemuse')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/itemuse", feature)

let handler = (m, ctx) => rbRun("rpg/itemuse", m, ctx)

handler.command = ['itemuse']
handler.help = ['itemuse']
handler.tags = ['rpg']

export default handler
