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
  const cmdBuild = rpgCmd(["build"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let user = rpgDb[sender]
                if (user.build) return reply(`🏠 Kamu sudah punya markas: *${user.build}*`)

                user.coin -= 500
                user.build = 'markas kayu'
                saveRpg()
                reply(`🧱 Kamu membangun *markas kayu*. (+rest, +safezone)`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdBuild, 'build')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/build", feature)

let handler = (m, ctx) => rbRun("rpg/build", m, ctx)

handler.command = ['build']
handler.help = ['build']
handler.tags = ['rpg']

export default handler
