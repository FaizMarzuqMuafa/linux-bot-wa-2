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
import { rpgCmd, tebakLeaderboardRun } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["tebakld"], (A) => tebakLeaderboardRun(A), { tags: 'tebak', desc: 'Leaderboard game tebak-tebakan' })


  const rbPlugin = oneCommand(cmd, 'tebakld')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("tebak/tebakld", feature)

let handler = (m, ctx) => rbRun("tebak/tebakld", m, ctx)

handler.command = ['tebakld']
handler.help = ['tebakld']
handler.tags = ['tebak']
handler.description = 'Leaderboard game tebak-tebakan'

export default handler
