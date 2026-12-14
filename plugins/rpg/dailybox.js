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
  const cmdDailybox = rpgCmd(["dailybox"], async (A) => {
      const { initRpgUser, sender, pushname, rpgDb, reply, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                let u = rpgDb[sender]
                let now = Date.now()
                if (u.lastBox && now - u.lastBox < 86400000) return reply(`📦 Kamu sudah ambil hari ini.`)

                u.lastBox = now
                let hadiah = ['ramuan', 'kunci', 'fragmen'][Math.floor(Math.random() * 3)]
                u.inv.push(hadiah)
                saveRpg()
                reply(`🎁 Kamu mendapat *${hadiah}* dari kotak harian!`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdDailybox, 'dailybox')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/dailybox", feature)

let handler = (m, ctx) => rbRun("rpg/dailybox", m, ctx)

handler.command = ['dailybox']
handler.help = ['dailybox']
handler.tags = ['rpg']

export default handler
