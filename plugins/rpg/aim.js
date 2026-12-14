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
  const cmdAim = rpgCmd(["aim"], async (A) => {
      const { m, reply, initRpgUser, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                if (!m.quoted) return reply('reply target musuh.')
                let target = m.quoted.sender
                initRpgUser(target)
                rpgDb[target].hp -= 50
                saveRpg()
                reply(`🎯 Kamu membidik dan menyerang ${target}, -50 HP!`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdAim, 'aim')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/aim", feature)

let handler = (m, ctx) => rbRun("rpg/aim", m, ctx)

handler.command = ['aim']
handler.help = ['aim']
handler.tags = ['rpg']

export default handler
