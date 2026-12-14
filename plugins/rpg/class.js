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
  const cmdClass = rpgCmd(["class"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, text, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let user = rpgDb[sender]
                if (user.class) return reply(`🧝‍♂️ Kamu sudah memilih kelas: *${user.class}*`)
                if (!text) return reply(`Kelas tersedia: *knight*, *mage*, *archer*`)

                let pilihan = ['knight', 'mage', 'archer']
                if (!pilihan.includes(text.toLowerCase())) return reply(`Kelas tidak valid.`)

                user.class = text.toLowerCase()
                saveRpg()
                reply(`✅ Kamu kini seorang *${user.class}*!`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdClass, 'class')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/class", feature)

let handler = (m, ctx) => rbRun("rpg/class", m, ctx)

handler.command = ['class']
handler.help = ['class']
handler.tags = ['rpg']

export default handler
