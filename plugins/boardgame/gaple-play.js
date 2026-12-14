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
  const cmd = rpgCmd(["gaple-play"], (A) => gapleRun(A, 'play'), { tags: 'boardgame', group: true, desc: 'Mainkan kartu: .gaple-play <nomor> <left/right>' })


  const rbPlugin = oneCommand(cmd, 'gaple-play')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/gaple-play", feature)

let handler = (m, ctx) => rbRun("boardgame/gaple-play", m, ctx)

handler.command = ['gaple-play']
handler.help = ['gaple-play']
handler.tags = ['boardgame']
handler.description = 'Mainkan kartu: .gaple-play <nomor> <left/right>'
handler.group = true

export default handler
