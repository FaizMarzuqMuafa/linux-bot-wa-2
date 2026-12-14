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
  const cmdZombieevent = rpgCmd(["zombieevent"], async (A) => {
      const { rpgDb, saveRpg, reply } = A
      switch (0) {
          default:
              {
                for (let id in rpgDb) {
                  rpgDb[id].hp = Math.max(1, rpgDb[id].hp - 20)
                }
                saveRpg()
                reply(`🧟 Wabah zombie! Semua pemain kehilangan 20 HP!`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdZombieevent, 'zombieevent')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/zombieevent", feature)

let handler = (m, ctx) => rbRun("rpg/zombieevent", m, ctx)

handler.command = ['zombieevent']
handler.help = ['zombieevent']
handler.tags = ['rpg']

export default handler
