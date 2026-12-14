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
  const cmdPassive = rpgCmd(["passive"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let passive = rpgDb[sender].passive || 'Belum ada'
                reply(`🌀 *Skill Pasif:* ${passive}`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdPassive, 'passive')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/passive", feature)

let handler = (m, ctx) => rbRun("rpg/passive", m, ctx)

handler.command = ['passive']
handler.help = ['passive']
handler.tags = ['rpg']

export default handler
