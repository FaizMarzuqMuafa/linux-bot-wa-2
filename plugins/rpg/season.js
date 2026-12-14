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
  const cmdSeason = rpgCmd(["season"], async (A) => {
      const { reply } = A
      switch (0) {
          default:
              {
                const musim = ['semi', 'panas', 'gugur', 'salju']
                const active = musim[Math.floor(Math.random() * musim.length)]
                global.rpgSeason = active
                reply(`📆 Musim saat ini adalah *${active.toUpperCase()}*.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdSeason, 'season')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/season", feature)

let handler = (m, ctx) => rbRun("rpg/season", m, ctx)

handler.command = ['season']
handler.help = ['season']
handler.tags = ['rpg']

export default handler
