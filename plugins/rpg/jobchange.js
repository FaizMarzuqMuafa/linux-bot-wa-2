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
  const cmdJobchange = rpgCmd(["jobchange"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                if (rpgDb[sender].level < 10) return reply(`🔒 Butuh level 10 untuk ganti class.`)
                rpgDb[sender].class = null
                saveRpg()
                reply(`🧠 Kamu dapat memilih class baru dengan perintah *class [nama]*`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdJobchange, 'jobchange')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/jobchange", feature)

let handler = (m, ctx) => rbRun("rpg/jobchange", m, ctx)

handler.command = ['jobchange']
handler.help = ['jobchange']
handler.tags = ['rpg']

export default handler
