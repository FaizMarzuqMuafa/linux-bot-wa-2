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
  const cmdTravel = rpgCmd(["travel"], async (A) => {
      const { initRpgUser, sender, pushname, text, reply, rpgDb, saveRpg } = A
      switch (0) {
          default:
              {
                initRpgUser(sender, pushname)
                const lokasi = ['hutan', 'desa', 'gunung', 'kuil']
                if (!text || !lokasi.includes(text.toLowerCase())) {
                  return reply(`🌍 Lokasi tersedia: ${lokasi.join(', ')}`)
                }
                rpgDb[sender].location = text.toLowerCase()
                saveRpg()
                reply(`🧭 Kamu berpindah ke *${text}*.`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdTravel, 'travel')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/travel", feature)

let handler = (m, ctx) => rbRun("rpg/travel", m, ctx)

handler.command = ['travel']
handler.help = ['travel']
handler.tags = ['rpg']

export default handler
