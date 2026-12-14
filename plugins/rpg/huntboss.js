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
  const cmdHuntboss = rpgCmd(["huntboss"], async (A) => {
      const { initRpgUser, sender, pushname, reply, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let dmg = Math.floor(Math.random() * 80) + 70
                global.bossHuntHp = global.bossHuntHp || 1000
                global.bossHuntHp -= dmg

                if (global.bossHuntHp <= 0) {
                  global.bossHuntHp = 0
                  reply(`🏆 Boss dikalahkan! Semua pemburu +1000 EXP`)
                  for (let id in rpgDb) rpgDb[id].exp += 1000
                  saveRpg()
                } else {
                  reply(`🎯 Kamu serang boss, DMG: ${dmg}. Sisa HP: ${global.bossHuntHp}`)
                }
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdHuntboss, 'huntboss')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/huntboss", feature)

let handler = (m, ctx) => rbRun("rpg/huntboss", m, ctx)

handler.command = ['huntboss']
handler.help = ['huntboss']
handler.tags = ['rpg']

export default handler
