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
import THEME from '../../lib/features/games/themes/bajaklaut.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('bajaklaut', 'bajaklaut-layar', (A) => worldRun(THEME, A, 'layar'), "Berlayar Dagang")
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("roleplay/bajaklaut-layar", feature)

let handler = (m, ctx) => rbRun("roleplay/bajaklaut-layar", m, ctx)

handler.command = ['bajaklaut-layar']
handler.help = ['bajaklaut-layar']
handler.tags = ['roleplay']
handler.description = 'Berlayar Dagang'

export default handler
