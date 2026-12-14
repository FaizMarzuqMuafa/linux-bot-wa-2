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
  const cmdCurse = rpgCmd(["curse"], async (A) => {
      const { initRpgUser, sender, pushname, m, reply, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (!m.quoted) return reply(`reply target untuk dikutuk.`)
                let target = m.quoted.sender
                initRpgUser(target)
                rpgDb[target].curse = true
                saveRpg()
                reply(`👻 Target telah dikutuk. Efek negatif akan aktif!`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdCurse, 'curse')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/curse", feature)

let handler = (m, ctx) => rbRun("rpg/curse", m, ctx)

handler.command = ['curse']
handler.help = ['curse']
handler.tags = ['rpg']

export default handler
