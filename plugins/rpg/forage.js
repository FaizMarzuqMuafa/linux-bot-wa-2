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
  const cmdForage = rpgCmd(["forage"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let tanaman = ['herba', 'akar ajaib', 'jamur emas']
                let item = tanaman[Math.floor(Math.random() * tanaman.length)]
                rpgDb[sender].inv.push(item)
                saveRpg()
                reply(`🌿 Kamu menemukan *${item}*!`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdForage, 'forage')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/forage", feature)

let handler = (m, ctx) => rbRun("rpg/forage", m, ctx)

handler.command = ['forage']
handler.help = ['forage']
handler.tags = ['rpg']

export default handler
