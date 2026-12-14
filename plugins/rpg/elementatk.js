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
  const cmdElementatk = rpgCmd(["elementatk"], async (A) => {
      const { initRpgUser, sender, pushname, text, m, reply, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (!text || !m.quoted) return reply(`Gunakan: *elementatk [serangan]* (reply target)`)

                let user = rpgDb[sender]
                let elemen = user.element || 'tanpa elemen'
                let damage = 30 + (user.element === 'api' ? 20 : 0)

                let target = m.quoted.sender
                initRpgUser(target)
                rpgDb[target].hp -= damage
                saveRpg()
                reply(`🌪️ Kamu menyerang dengan elemen *${elemen}*!\nTarget kehilangan ${damage} HP.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdElementatk, 'elementatk')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/elementatk", feature)

let handler = (m, ctx) => rbRun("rpg/elementatk", m, ctx)

handler.command = ['elementatk']
handler.help = ['elementatk']
handler.tags = ['rpg']

export default handler
