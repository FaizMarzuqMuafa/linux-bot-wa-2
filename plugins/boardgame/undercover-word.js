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
import { undercoverRun } from '../../lib/features/games/party/undercover.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('undercover', 'undercover-word', (A) => undercoverRun(A, 'word'), "Kata rahasiamu (chat pribadi)", { group: false })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/undercover-word", feature)

let handler = (m, ctx) => rbRun("boardgame/undercover-word", m, ctx)

handler.command = ['undercover-word']
handler.help = ['undercover-word']
handler.tags = ['boardgame']
handler.description = 'Kata rahasiamu (chat pribadi)'

export default handler
