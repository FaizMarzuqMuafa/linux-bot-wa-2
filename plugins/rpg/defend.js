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
  const cmdDefend = rpgCmd(["defend"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (!rpgDb[sender].build) return reply(`🧱 Kamu belum punya markas.`)
                let bonus = 50
                rpgDb[sender].def += bonus
                saveRpg()
                reply(`🛡️ Kamu memperkuat markas. DEF bertambah ${bonus}`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdDefend, 'defend')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/defend", feature)

let handler = (m, ctx) => rbRun("rpg/defend", m, ctx)

handler.command = ['defend']
handler.help = ['defend']
handler.tags = ['rpg']

export default handler
