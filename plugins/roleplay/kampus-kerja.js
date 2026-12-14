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
import THEME from '../../lib/features/games/themes/kampus.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('kampus', 'kampus-kerja', (A) => worldRun(THEME, A, 'kerja'), "Kerja Sambilan")
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("roleplay/kampus-kerja", feature)

let handler = (m, ctx) => rbRun("roleplay/kampus-kerja", m, ctx)

handler.command = ['kampus-kerja']
handler.help = ['kampus-kerja']
handler.tags = ['roleplay']
handler.description = 'Kerja Sambilan'

export default handler
