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
import { adapt } from '../../lib/core/plugin-engine.js'

const feature = async ({ rbG, rbLib }) => {
  let handler = async (m, { conn }) => {
    let user = global.db.data.users[m.sender]
    if (!user) return

    if (user.rpg) return m.reply('🧙 Kamu sudah memulai petualangan!')

    user.rpg = {
      level: 1,
      exp: 0,
      hp: 100,
      atk: 10,
      gold: 50,
      inventory: [],
      lastHunt: 0
    }

    m.reply(`🎮 Petualangan dimulai!\n\n📊 Level: 1\n❤️ HP: 100\n🪙 Gold: 50\n🔪 ATK: 10\n\nGunakan *.berburu* untuk mulai bertarung!`)
  }

  handler.help = ['mulai']
  handler.tags = ['rpg']
  handler.command = /^mulai$/i
  handler.limit = false

  const rbPlugin = adapt(handler, { category: 'rpg' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("rpg/mulai", feature)

let handler = (m, ctx) => rbRun("rpg/mulai", m, ctx)

handler.command = ['mulai']
handler.help = ['mulai']
handler.tags = ['rpg']

export default handler
