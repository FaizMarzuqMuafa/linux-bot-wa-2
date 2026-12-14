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
import { cmd, targetOf } from '../../lib/features/games/shared/game-helpers.js'
import { bgStatText } from '../../lib/features/games/board/board-meta.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('boardgame', 'boardgame-stat', (A) => A.reply(bgStatText(targetOf(A) || A.sender)), "Statistik boardgame kamu atau pemain lain (@user)", { group: false })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/boardgame-stat", feature)

let handler = (m, ctx) => rbRun("boardgame/boardgame-stat", m, ctx)

handler.command = ['boardgame-stat']
handler.help = ['boardgame-stat']
handler.tags = ['boardgame']
handler.description = 'Statistik boardgame kamu atau pemain lain (@user)'
handler.group = false

export default handler
