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
  const cmdDeath = rpgCmd(["death"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let user = rpgDb[sender]
                if (user.hp && user.hp <= 0) {
                  reply(`☠️ Kamu sudah mati! Gunakan *revive* untuk bangkit.`)
                  break
                }

                user.hp = 0
                user.coin = Math.floor(user.coin * 0.5)
                reply(`☠️ Kamu tewas...\nKoinmu berkurang jadi ${user.coin}. Gunakan *revive* untuk hidup kembali.`)
                saveRpg()
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdDeath, 'death')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/death", feature)

let handler = (m, ctx) => rbRun("rpg/death", m, ctx)

handler.command = ['death']
handler.help = ['death']
handler.tags = ['rpg']

export default handler
