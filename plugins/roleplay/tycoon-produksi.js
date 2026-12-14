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
import THEME from '../../lib/features/games/themes/tycoon.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('tycoon', 'tycoon-produksi', (A) => worldRun(THEME, A, 'produksi'), "Produksi Massal")
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("roleplay/tycoon-produksi", feature)

let handler = (m, ctx) => rbRun("roleplay/tycoon-produksi", m, ctx)

handler.command = ['tycoon-produksi']
handler.help = ['tycoon-produksi']
handler.tags = ['roleplay']
handler.description = 'Produksi Massal'

export default handler
