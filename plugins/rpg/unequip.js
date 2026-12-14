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
  const cmdUnequip = rpgCmd(["unequip"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let user = rpgDb[sender]
                let removed = []

                if (user.weapon) {
                  user.inv.push(user.weapon)
                  removed.push(`🗡️ ${user.weapon}`)
                  user.weapon = ''
                }
                if (user.armor) {
                  user.inv.push(user.armor)
                  removed.push(`🛡️ ${user.armor}`)
                  user.armor = ''
                }

                if (!removed.length) {
                  reply(`Kamu tidak sedang memakai senjata atau armor.`)
                  break
                }

                saveRpg()
                reply(`🔧 Kamu melepas:\n${removed.join('\n')}`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdUnequip, 'unequip')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/unequip", feature)

let handler = (m, ctx) => rbRun("rpg/unequip", m, ctx)

handler.command = ['unequip']
handler.help = ['unequip']
handler.tags = ['rpg']

export default handler
