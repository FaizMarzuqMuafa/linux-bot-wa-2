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
  const cmdKingdom = rpgCmd(["kingdom"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, text, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let user = rpgDb[sender]
                if (user.kingdom) return reply(`👑 Kerajaanmu: *${user.kingdom}*`)

                if (!text) return reply(`Ketik: *kingdom nama_kerajaanmu*`)
                user.kingdom = text
                saveRpg()
                reply(`🏯 Kamu mendirikan kerajaan *${text}*!`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdKingdom, 'kingdom')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/kingdom", feature)

let handler = (m, ctx) => rbRun("rpg/kingdom", m, ctx)

handler.command = ['kingdom']
handler.help = ['kingdom']
handler.tags = ['rpg']

export default handler
