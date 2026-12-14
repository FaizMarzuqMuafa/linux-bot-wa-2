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
import { mafiaRun } from '../../lib/features/games/party/mafia.js'

const feature = async ({ rbG, rbLib }) => {

  const rbPlugin = cmd('mafia', 'mafia-aksi', (A) => mafiaRun(A, 'aksi'), "Aksi malam (chat pribadi)", { group: false })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/mafia-aksi", feature)

let handler = (m, ctx) => rbRun("boardgame/mafia-aksi", m, ctx)

handler.command = ['mafia-aksi']
handler.help = ['mafia-aksi']
handler.tags = ['boardgame']
handler.description = 'Aksi malam (chat pribadi)'

export default handler
