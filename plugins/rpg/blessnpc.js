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
  const cmdBlessnpc = rpgCmd(["blessnpc"], async (A) => {
      const { initRpgUser, sender, pushname, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let bonus = ['+10 HP', '+5 DEF', '+100 EXP']
                let buff = bonus[Math.floor(Math.random() * bonus.length)]
                reply(`✨ NPC memberkati kamu!\nEfek: ${buff}`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdBlessnpc, 'blessnpc')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/blessnpc", feature)

let handler = (m, ctx) => rbRun("rpg/blessnpc", m, ctx)

handler.command = ['blessnpc']
handler.help = ['blessnpc']
handler.tags = ['rpg']

export default handler
