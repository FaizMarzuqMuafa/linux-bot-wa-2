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
  const cmdElement = rpgCmd(["element"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, text, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let user = rpgDb[sender]

                if (user.element) {
                  reply(`🔮 Elemenmu sudah dipilih: *${user.element}*`)
                  break
                }

                const pilihan = ['api', 'air', 'tanah', 'angin']
                if (!text || !pilihan.includes(text.toLowerCase())) {
                  reply(`Pilih elemen: *api*, *air*, *tanah*, *angin*\nContoh: *element api*`)
                  break
                }

                user.element = text.toLowerCase()
                saveRpg()
                reply(`✅ Elemenmu kini: *${user.element}*`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdElement, 'element')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/element", feature)

let handler = (m, ctx) => rbRun("rpg/element", m, ctx)

handler.command = ['element']
handler.help = ['element']
handler.tags = ['rpg']

export default handler
