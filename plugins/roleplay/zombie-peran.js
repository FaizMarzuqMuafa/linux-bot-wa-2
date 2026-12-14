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
import THEME from '../../lib/features/games/themes/zombie.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('zombie', 'zombie-peran', (A) => worldRun(THEME, A, 'peran'), "Daftar/ganti peran")
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("roleplay/zombie-peran", feature)

let handler = (m, ctx) => rbRun("roleplay/zombie-peran", m, ctx)

handler.command = ['zombie-peran']
handler.help = ['zombie-peran']
handler.tags = ['roleplay']
handler.description = 'Daftar/ganti peran'

export default handler
