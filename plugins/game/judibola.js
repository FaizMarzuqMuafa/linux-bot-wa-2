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
import { rpgCmd, judiBolaRun } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["judibola"], (A) => judiBolaRun(A), { tags: 'game', group: true, desc: 'Judi bola: tebak klub pemenang, taruhan 10 limit' })


  const rbPlugin = oneCommand(cmd, 'judibola')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("game/judibola", feature)

let handler = (m, ctx) => rbRun("game/judibola", m, ctx)

handler.command = ['judibola']
handler.help = ['judibola']
handler.tags = ['game']
handler.description = 'Judi bola: tebak klub pemenang, taruhan 10 limit'
handler.group = true

export default handler
