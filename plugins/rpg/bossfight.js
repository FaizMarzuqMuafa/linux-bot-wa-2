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
  const cmdBossfight = rpgCmd(["bossfight"], async (A) => {
      const { reply, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                global.bossHp = global.bossHp || 500
                let dmg = 100 + Math.floor(Math.random() * 100)
                global.bossHp -= dmg
                if (global.bossHp <= 0) {
                  global.bossHp = 0
                  reply(`👑 Boss dikalahkan! Semua player +500 EXP`)
                  for (let id in rpgDb) rpgDb[id].exp += 500
                  saveRpg()
                } else {
                  reply(`⚔️ Kamu menyerang boss dan memberi ${dmg} DMG.\nSisa HP Boss: ${global.bossHp}`)
                }
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdBossfight, 'bossfight')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/bossfight", feature)

let handler = (m, ctx) => rbRun("rpg/bossfight", m, ctx)

handler.command = ['bossfight']
handler.help = ['bossfight']
handler.tags = ['rpg']

export default handler
