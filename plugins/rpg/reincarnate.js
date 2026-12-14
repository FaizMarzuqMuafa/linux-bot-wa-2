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
  const cmdReincarnate = rpgCmd(["reincarnate"], async (A) => {
      const { initRpgUser, sender, rpgDb, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender)
                let user = rpgDb[sender]
                if (user.level < 30) return reply(`🧘 Hanya yang sudah mencapai level 30 bisa bereinkarnasi.`)

                user.level = 1
                user.exp = 0
                user.gold = 0
                user.reincarnation = (user.reincarnation || 0) + 1
                user.passiveBonus = (user.passiveBonus || 0) + 5
                saveRpg()
                return reply(`🔁 Kamu telah bereinkarnasi!\nBonus permanen: +5% power setiap kali kamu bereinkarnasi.`)
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdReincarnate, 'reincarnate')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/reincarnate", feature)

let handler = (m, ctx) => rbRun("rpg/reincarnate", m, ctx)

handler.command = ['reincarnate']
handler.help = ['reincarnate']
handler.tags = ['rpg']

export default handler
