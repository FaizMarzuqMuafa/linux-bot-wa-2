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
  const cmdScout = rpgCmd(["scout"], async (A) => {
      const { m, reply, initRpgUser, rpgDb } = A
      switch (0) {
          default:
              {
                if (!m.quoted) return reply('reply target untuk diintai.')
                let target = m.quoted.sender
                initRpgUser(target)
                let loc = rpgDb[target].location || 'rahasia'
                reply(`🔍 Lokasi musuh: ${loc}`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdScout, 'scout')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/scout", feature)

let handler = (m, ctx) => rbRun("rpg/scout", m, ctx)

handler.command = ['scout']
handler.help = ['scout']
handler.tags = ['rpg']

export default handler
