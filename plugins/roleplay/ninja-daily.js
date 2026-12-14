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
import { cmd } from '../../lib/features/games/shared/game-helpers.js'
import { worldRun } from '../../lib/features/games/rpg/rpg-world.js'
import THEME from '../../lib/features/games/themes/ninja.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('ninja', 'ninja-daily', (A) => worldRun(THEME, A, 'daily'), "Bonus harian")
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("roleplay/ninja-daily", feature)

let handler = (m, ctx) => rbRun("roleplay/ninja-daily", m, ctx)

handler.command = ['ninja-daily']
handler.help = ['ninja-daily']
handler.tags = ['roleplay']
handler.description = 'Bonus harian'

export default handler
