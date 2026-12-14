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
  const cmd = rpgCmd(["uno-join"], (A) => unoRun(A, 'join'), { tags: 'boardgame', group: true, desc: 'Ikut permainan UNO' })


  const rbPlugin = oneCommand(cmd, 'uno-join')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/uno-join", feature)

let handler = (m, ctx) => rbRun("boardgame/uno-join", m, ctx)

handler.command = ['uno-join']
handler.help = ['uno-join']
handler.tags = ['boardgame']
handler.description = 'Ikut permainan UNO'
handler.group = true

export default handler
