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
  const cmdStash = rpgCmd(["stash"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, text, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let user = rpgDb[sender]
                user.storage ||= []

                if (!text) {
                  let list = user.storage.length ? user.storage.map(i => `- ${i}`).join('\n') : '📭 Kosong'
                  reply(`📦 *STORAGE*\n${list}\n\nKetik *stash itemmu* untuk mengambil.`)
                  break
                }

                let idx = user.storage.indexOf(text)
                if (idx === -1) {
                  reply(`Item *${text}* tidak ada di storage.`)
                  break
                }

                user.storage.splice(idx, 1)
                user.inv.push(text)
                saveRpg()

                reply(`📤 Kamu mengambil *${text}* dari storage.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdStash, 'stash')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/stash", feature)

let handler = (m, ctx) => rbRun("rpg/stash", m, ctx)

handler.command = ['stash']
handler.help = ['stash']
handler.tags = ['rpg']

export default handler
