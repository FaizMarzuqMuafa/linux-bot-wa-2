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
  const cmdRevive = rpgCmd(["revive"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let user = rpgDb[sender]
                if (user.hp > 0) return reply(`❤️ Kamu masih hidup.`)

                if (user.coin < 200) return reply(`💰 Butuh 200 koin untuk hidup kembali.`)

                user.coin -= 200
                user.hp = 100
                saveRpg()
                reply(`💉 Kamu bangkit kembali dengan 100 HP.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdRevive, 'revive')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/revive", feature)

let handler = (m, ctx) => rbRun("rpg/revive", m, ctx)

handler.command = ['revive']
handler.help = ['revive']
handler.tags = ['rpg']

export default handler
