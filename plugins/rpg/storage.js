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
  const cmdStorage = rpgCmd(["storage"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, text, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let user = rpgDb[sender]
                user.storage ||= []

                if (!text) {
                  reply(`Ketik nama item yang ingin disimpan. Contoh: *storage ramuan*`)
                  break
                }

                let idx = user.inv.indexOf(text)
                if (idx === -1) {
                  reply(`Item *${text}* tidak ada di inventory.`)
                  break
                }

                user.inv.splice(idx, 1)
                user.storage.push(text)
                saveRpg()

                reply(`📦 Kamu menyimpan *${text}* ke dalam gudang.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdStorage, 'storage')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/storage", feature)

let handler = (m, ctx) => rbRun("rpg/storage", m, ctx)

handler.command = ['storage']
handler.help = ['storage']
handler.tags = ['rpg']

export default handler
