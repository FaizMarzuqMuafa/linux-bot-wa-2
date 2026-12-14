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
  const cmdKoboy = rpgCmd(["koboy-leveltop"], (A) => koboyRun(A, 'leveltop'), { tags: 'roleplay' })


  const rbPlugin = oneCommand(cmdKoboy, 'koboy-leveltop')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("roleplay/koboy-leveltop", feature)

let handler = (m, ctx) => rbRun("roleplay/koboy-leveltop", m, ctx)

handler.command = ['koboy-leveltop']
handler.help = ['koboy-leveltop']
handler.tags = ['roleplay']

export default handler
