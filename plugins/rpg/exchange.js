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
  const cmdExchange = rpgCmd(["exchange"], async (A) => {
      const { initRpgUser, sender, pushname, text, rpgDb, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (!text || !rpgDb[sender].inv.includes(text)) return reply(`Kamu tidak punya item *${text}*`)
                rpgDb[sender].inv = rpgDb[sender].inv.filter(i => i !== text)
                rpgDb[sender].coin += 200
                saveRpg()
                reply(`🪙 Kamu tukar *${text}* jadi 200 koin.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdExchange, 'exchange')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/exchange", feature)

let handler = (m, ctx) => rbRun("rpg/exchange", m, ctx)

handler.command = ['exchange']
handler.help = ['exchange']
handler.tags = ['rpg']

export default handler
