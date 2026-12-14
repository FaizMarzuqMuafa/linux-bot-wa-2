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
  const cmdMutate = rpgCmd(["mutate"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let skill = ['firewave', 'windblast', 'darkspike']
                let acak = skill[Math.floor(Math.random() * skill.length)]
                rpgDb[sender].skill = acak
                saveRpg()
                reply(`🧬 Skillmu berubah menjadi *${acak}*`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdMutate, 'mutate')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/mutate", feature)

let handler = (m, ctx) => rbRun("rpg/mutate", m, ctx)

handler.command = ['mutate']
handler.help = ['mutate']
handler.tags = ['rpg']

export default handler
