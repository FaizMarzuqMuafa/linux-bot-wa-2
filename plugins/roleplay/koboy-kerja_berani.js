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
import { rpgCmd, koboyRun } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  const cmdKoboy = rpgCmd(["koboy-kerja_berani"], (A) => koboyRun(A, 'kerja_berani'), { tags: 'roleplay' })


  const rbPlugin = oneCommand(cmdKoboy, 'koboy-kerja_berani')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("roleplay/koboy-kerja_berani", feature)

let handler = (m, ctx) => rbRun("roleplay/koboy-kerja_berani", m, ctx)

handler.command = ['koboy-kerja_berani']
handler.help = ['koboy-kerja_berani']
handler.tags = ['roleplay']

export default handler
