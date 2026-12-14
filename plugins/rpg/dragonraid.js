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
  const cmdDragonraid = rpgCmd(["dragonraid"], async (A) => {
      const { rpgDb, saveRpg, reply } = A
      switch (0) {
          default:
              {
                global.dragonHp = global.dragonHp || 3000
                let dmg = 150 + Math.floor(Math.random() * 100)
                global.dragonHp -= dmg

                if (global.dragonHp <= 0) {
                  global.dragonHp = 0
                  for (let id in rpgDb) rpgDb[id].exp += 2000
                  saveRpg()
                  reply(`🐉 RAID BERHASIL! Semua player +2000 EXP!`)
                } else {
                  reply(`🐉 Kamu serang naga! DMG: ${dmg}, Sisa HP: ${global.dragonHp}`)
                }
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdDragonraid, 'dragonraid')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/dragonraid", feature)

let handler = (m, ctx) => rbRun("rpg/dragonraid", m, ctx)

handler.command = ['dragonraid']
handler.help = ['dragonraid']
handler.tags = ['rpg']

export default handler
