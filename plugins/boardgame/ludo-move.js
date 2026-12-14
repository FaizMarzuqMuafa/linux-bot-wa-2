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
import { ludoRun } from '../../lib/features/games/board/ludo.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('ludo', 'ludo-move', (A) => ludoRun(A, 'move'), "Jalankan bidak", { group: true })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/ludo-move", feature)

let handler = (m, ctx) => rbRun("boardgame/ludo-move", m, ctx)

handler.command = ['ludo-move']
handler.help = ['ludo-move']
handler.tags = ['boardgame']
handler.description = 'Jalankan bidak'
handler.group = true

export default handler
