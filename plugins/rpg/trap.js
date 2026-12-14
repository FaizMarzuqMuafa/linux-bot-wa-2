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
  const cmdTrap = rpgCmd(["trap"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                rpgDb[sender].trap = true
                saveRpg()
                reply(`🕳️ Kamu memasang jebakan di lokasi saat ini.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdTrap, 'trap')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/trap", feature)

let handler = (m, ctx) => rbRun("rpg/trap", m, ctx)

handler.command = ['trap']
handler.help = ['trap']
handler.tags = ['rpg']

export default handler
