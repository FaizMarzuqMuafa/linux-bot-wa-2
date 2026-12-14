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
import { rpgCmd, caturRun } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["catur-skip"], (A) => caturRun(A, 'skip'), { tags: 'boardgame' })


  const rbPlugin = oneCommand(cmd, 'catur-skip')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/catur-skip", feature)

let handler = (m, ctx) => rbRun("boardgame/catur-skip", m, ctx)

handler.command = ['catur-skip']
handler.help = ['catur-skip']
handler.tags = ['boardgame']

export default handler
