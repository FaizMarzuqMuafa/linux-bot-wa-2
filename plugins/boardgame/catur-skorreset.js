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
  const cmd = rpgCmd(["catur-skorreset"], (A) => caturRun(A, 'skorreset'), { tags: 'boardgame' })


  const rbPlugin = oneCommand(cmd, 'catur-skorreset')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/catur-skorreset", feature)

let handler = (m, ctx) => rbRun("boardgame/catur-skorreset", m, ctx)

handler.command = ['catur-skorreset']
handler.help = ['catur-skorreset']
handler.tags = ['boardgame']

export default handler
