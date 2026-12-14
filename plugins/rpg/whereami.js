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
  const cmdWhereami = rpgCmd(["whereami"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let loc = rpgDb[sender].location || 'tidak diketahui'
                reply(`📍 Kamu berada di: *${loc}*`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdWhereami, 'whereami')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/whereami", feature)

let handler = (m, ctx) => rbRun("rpg/whereami", m, ctx)

handler.command = ['whereami']
handler.help = ['whereami']
handler.tags = ['rpg']

export default handler
