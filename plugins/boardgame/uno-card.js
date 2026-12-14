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
  const cmd = rpgCmd(["uno-card"], (A) => unoRun(A, 'card'), { tags: 'boardgame', group: true, desc: 'Lihat gambar kartu: .uno-card <nomor>' })


  const rbPlugin = oneCommand(cmd, 'uno-card')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("boardgame/uno-card", feature)

let handler = (m, ctx) => rbRun("boardgame/uno-card", m, ctx)

handler.command = ['uno-card']
handler.help = ['uno-card']
handler.tags = ['boardgame']
handler.description = 'Lihat gambar kartu: .uno-card <nomor>'
handler.group = true

export default handler
