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
  const cmd = rpgCmd(["uno-play"], (A) => unoRun(A, 'play'), { tags: 'boardgame', group: true, desc: 'Mainkan kartu: .uno-play <nomor>' })


  const rbPlugin = oneCommand(cmd, 'uno-play')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/uno-play", feature)

let handler = (m, ctx) => rbRun("boardgame/uno-play", m, ctx)

handler.command = ['uno-play']
handler.help = ['uno-play']
handler.tags = ['boardgame']
handler.description = 'Mainkan kartu: .uno-play <nomor>'
handler.group = true

export default handler
