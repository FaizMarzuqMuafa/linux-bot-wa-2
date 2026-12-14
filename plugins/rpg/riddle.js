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
  const cmdRiddle = rpgCmd(["riddle"], async (A) => {
      const { reply } = A
      switch (0) {
          default:
              {
                let soal = `❓ Aku punya kaki tapi tak bisa jalan. Siapa aku?`
                reply(soal)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdRiddle, 'riddle')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/riddle", feature)

let handler = (m, ctx) => rbRun("rpg/riddle", m, ctx)

handler.command = ['riddle']
handler.help = ['riddle']
handler.tags = ['rpg']

export default handler
