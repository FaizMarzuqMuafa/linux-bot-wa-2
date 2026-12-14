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
import { rpgCmd, unoRun } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["uno-pass"], (A) => unoRun(A, 'pass'), { tags: 'boardgame', group: true, desc: 'Lewati giliran' })


  const rbPlugin = oneCommand(cmd, 'uno-pass')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/uno-pass", feature)

let handler = (m, ctx) => rbRun("boardgame/uno-pass", m, ctx)

handler.command = ['uno-pass']
handler.help = ['uno-pass']
handler.tags = ['boardgame']
handler.description = 'Lewati giliran'
handler.group = true

export default handler
