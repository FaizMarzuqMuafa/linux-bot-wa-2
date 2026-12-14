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
  const cmdStat = rpgCmd(["stat"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let u = rpgDb[sender]
                reply(`📊 *STAT KARAKTER*
            💪 ATK: ${u.weapon ? 30 : 10}
            🛡️ DEF: ${u.armor ? 25 : 10}
            ⚡ SPD: ${u.class === 'archer' ? 20 : 10}
            `)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdStat, 'stat')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/stat", feature)

let handler = (m, ctx) => rbRun("rpg/stat", m, ctx)

handler.command = ['stat']
handler.help = ['stat']
handler.tags = ['rpg']

export default handler
