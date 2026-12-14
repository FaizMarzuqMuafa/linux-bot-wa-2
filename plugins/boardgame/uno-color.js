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
  const cmd = rpgCmd(["uno-color"], (A) => unoRun(A, 'color'), { tags: 'boardgame', group: true, desc: 'Pilih warna setelah wild: .uno-color <red|yellow|green|blue>' })


  const rbPlugin = oneCommand(cmd, 'uno-color')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/uno-color", feature)

let handler = (m, ctx) => rbRun("boardgame/uno-color", m, ctx)

handler.command = ['uno-color']
handler.help = ['uno-color']
handler.tags = ['boardgame']
handler.description = 'Pilih warna setelah wild: .uno-color <red|yellow|green|blue>'
handler.group = true

export default handler
