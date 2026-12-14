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
import { rpgPlugin } from '../../lib/features/games/rpg/rpg-system.js'
import { getDatabase } from '../../lib/features/games/rpg/rpg-system.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'clanleave',
      alias: [],
      category: 'clan',
      description: 'Keluar dari clan',
      usage: '.clanleave',
      example: '.clanleave',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }

  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)

      if (!user?.clanId) return m.reply(`❌ Kamu belum punya clan`)
      if (!db.db.data.clans) db.db.data.clans = {}

      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          db.setUser(m.sender, { clanId: null })
          db.save()
          return m.reply(`❌ Clan tidak ditemukan, data dibersihkan`)
      }

      if (clan.leader === m.sender) {
          if (clan.members.length > 1) {
              return m.reply(
                  `❌ Kamu adalah leader!\n\n` +
                  `Transfer dulu: *.clantransfer @user*\n` +
                  `Atau kick semua member terlebih dahulu`
              )
          }
          delete db.db.data.clans[user.clanId]
          db.setUser(m.sender, { clanId: null })
          db.save()

          const emblem = clan.emblem || '🏰'
          return m.reply(`${emblem} Clan *${clan.name}* telah dibubarkan`)
      }

      clan.members = clan.members.filter(jid => jid !== m.sender)
      db.setUser(m.sender, { clanId: null })
      db.save()

      await m.reply(`👋 Kamu keluar dari *${clan.name}*`)
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'clan' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("clan/clanleave", feature)

let handler = (m, ctx) => rbRun("clan/clanleave", m, ctx)

handler.command = ['clanleave']
handler.help = ['.clanleave']
handler.tags = ['clan']
handler.description = 'Keluar dari clan'
handler.example = '.clanleave'

export default handler
