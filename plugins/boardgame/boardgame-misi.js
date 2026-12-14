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
import { bgMissionText } from '../../lib/features/games/board/board-meta.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('boardgame', 'boardgame-misi', (A) => A.reply(bgMissionText(A.sender)), "Misi harian boardgame dan hadiahnya", { group: false })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/boardgame-misi", feature)

let handler = (m, ctx) => rbRun("boardgame/boardgame-misi", m, ctx)

handler.command = ['boardgame-misi']
handler.help = ['boardgame-misi']
handler.tags = ['boardgame']
handler.description = 'Misi harian boardgame dan hadiahnya'
handler.group = false

export default handler
