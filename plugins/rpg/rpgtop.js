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
  const cmdRpgtop = rpgCmd(["rpgtop"], async (A) => {
      const { rpgDb, reply } = A
      switch (0) {
          default:
              {
                let list = Object.entries(rpgDb)
                  .map(([id, u]) => ({ name: u.name, coin: u.coin }))
                  .sort((a, b) => b.coin - a.coin)
                  .slice(0, 10)
                  .map((u, i) => `${i + 1}. ${u.name} - 💰 ${u.coin}`)
                  .join('\n')

                reply(`🏆 *TOP 10 PEMAIN TERKAYA*\n\n${list}`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdRpgtop, 'rpgtop')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/rpgtop", feature)

let handler = (m, ctx) => rbRun("rpg/rpgtop", m, ctx)

handler.command = ['rpgtop']
handler.help = ['rpgtop']
handler.tags = ['rpg']

export default handler
