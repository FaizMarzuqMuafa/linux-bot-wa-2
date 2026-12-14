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
  const cmdKoboy = rpgCmd(["koboy-tebak"], (A) => koboyRun(A, 'tebak'), { tags: 'roleplay' })


  const rbPlugin = oneCommand(cmdKoboy, 'koboy-tebak')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("roleplay/koboy-tebak", feature)

let handler = (m, ctx) => rbRun("roleplay/koboy-tebak", m, ctx)

handler.command = ['koboy-tebak']
handler.help = ['koboy-tebak']
handler.tags = ['roleplay']

export default handler
