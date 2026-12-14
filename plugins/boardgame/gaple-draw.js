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
import { rpgCmd, gapleRun } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["gaple-draw"], (A) => gapleRun(A, 'draw'), { tags: 'boardgame', group: true, desc: 'Ambil kartu dari deck jika buntu' })


  const rbPlugin = oneCommand(cmd, 'gaple-draw')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/gaple-draw", feature)

let handler = (m, ctx) => rbRun("boardgame/gaple-draw", m, ctx)

handler.command = ['gaple-draw']
handler.help = ['gaple-draw']
handler.tags = ['boardgame']
handler.description = 'Ambil kartu dari deck jika buntu'
handler.group = true

export default handler
