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

  const rbPlugin = cmd('bajaklaut', 'bajaklaut-daftar', (A) => worldRun(THEME, A, 'daftar'), "Daftar & pilih peran")
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("roleplay/bajaklaut-daftar", feature)

let handler = (m, ctx) => rbRun("roleplay/bajaklaut-daftar", m, ctx)

handler.command = ['bajaklaut-daftar']
handler.help = ['bajaklaut-daftar']
handler.tags = ['roleplay']
handler.description = 'Daftar & pilih peran'

export default handler
