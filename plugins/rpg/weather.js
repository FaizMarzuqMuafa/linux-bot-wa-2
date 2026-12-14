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
  const cmdWeather = rpgCmd(["weather"], async (A) => {
      const { reply } = A
      switch (0) {
          default:
              {
                const cuaca = ['cerah', 'hujan', 'badai', 'berkabut']
                const now = cuaca[Math.floor(Math.random() * cuaca.length)]
                global.rpgWeather = now
                reply(`🌦️ Cuaca hari ini: *${now.toUpperCase()}*`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdWeather, 'weather')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/weather", feature)

let handler = (m, ctx) => rbRun("rpg/weather", m, ctx)

handler.command = ['weather']
handler.help = ['weather']
handler.tags = ['rpg']

export default handler
