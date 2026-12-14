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

const feature = async ({ rbG, rbLib }) => {
  const cmdCodex = rpgCmd(["codex"], async (A) => {
      const { reply } = A
      switch (0) {
          default:
              {
                reply(`📜 *KODEX ITEM RPG*

            - 🗡️ pedang → +atk
            - 🛡️ armor → +def
            - 🧪 ramuan → pulih HP
            - 💀 tulang + kulit → ramuan (via *alchemy*)`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdCodex, 'codex')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/codex", feature)

let handler = (m, ctx) => rbRun("rpg/codex", m, ctx)

handler.command = ['codex']
handler.help = ['codex']
handler.tags = ['rpg']

export default handler
