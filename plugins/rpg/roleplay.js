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
  const cmdRoleplay = rpgCmd(["roleplay"], async (A) => {
      const { initRpgUser, sender, pushname, text, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (!text) {
                  reply(`Ketik teks RP-mu. Contoh: *roleplay aku memeluk naga yang terluka...*`)
                  break
                }

                reply(`🎭 *${pushname} beraksi:*\n_${text}_`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdRoleplay, 'roleplay')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/roleplay", feature)

let handler = (m, ctx) => rbRun("rpg/roleplay", m, ctx)

handler.command = ['roleplay']
handler.help = ['roleplay']
handler.tags = ['rpg']

export default handler
