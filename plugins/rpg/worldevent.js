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
  const cmdWorldevent = rpgCmd(["worldevent"], async (A) => {
      const { rpgDb, saveRpg, reply } = A
      switch (0) {
          default:
              {
                let events = [
                  '🌠 Hujan Meteor! Semua player +100 EXP!',
                  '🌧️ Banjir besar! Semua bank player -20%',
                  '🎁 Harta Karun Muncul! Gunakan *hunt* sekarang untuk dapat item langka!'
                ]
                let event = events[Math.floor(Math.random() * events.length)]

                for (let id in rpgDb) {
                  if (event.includes('+100 EXP')) rpgDb[id].exp += 100
                  if (event.includes('-20%')) rpgDb[id].bank = Math.floor(rpgDb[id].bank * 0.8)
                }

                saveRpg()
                reply(`🌍 *WORLD EVENT TERJADI!*\n\n${event}`)
                break
              }
      }
  }, { tags: 'rpg' })


  const rbPlugin = oneCommand(cmdWorldevent, 'worldevent')
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/worldevent", feature)

let handler = (m, ctx) => rbRun("rpg/worldevent", m, ctx)

handler.command = ['worldevent']
handler.help = ['worldevent']
handler.tags = ['rpg']

export default handler
