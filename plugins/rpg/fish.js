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
  const cmdFish = rpgCmd(["fish"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, saveRpg, reply } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let hasil = ['ikan biasa', 'ikan langka', 'ikan emas']
                let tangkapan = hasil[Math.floor(Math.random() * hasil.length)]
                rpgDb[sender].inv.push(tangkapan)
                saveRpg()
                reply(`🎣 Kamu memancing dan mendapatkan *${tangkapan}*!`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdFish, 'fish')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/fish", feature)

let handler = (m, ctx) => rbRun("rpg/fish", m, ctx)

handler.command = ['fish']
handler.help = ['fish']
handler.tags = ['rpg']

export default handler
