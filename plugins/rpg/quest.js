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
import { rpgCmd } from '../../lib/features/games/rpg/rpg-system.js'
import { oneCommand } from '../../lib/core/plugin-engine.js'
import { questRun } from '../../lib/data/database.js'

const feature = async ({ rbG, rbLib }) => {
  const cmd = rpgCmd(["quest"], async (A) => {
      return questRun(A)
  }, { tags: 'rpg', desc: 'Misi harian (kumpulkan item)' })


  const rbPlugin = oneCommand(cmd, 'quest')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/quest", feature)

let handler = (m, ctx) => rbRun("rpg/quest", m, ctx)

handler.command = ['quest']
handler.help = ['quest']
handler.tags = ['rpg']
handler.description = 'Misi harian (kumpulkan item)'

export default handler
