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
      name: 'clanjoin',
      alias: [],
      category: 'clan',
      description: 'Gabung ke clan',
      usage: '.clanjoin <clan_id>',
      example: '.clanjoin clan_123456',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }

  const MAX_MEMBERS = 50

  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)
      const clanId = m.text?.trim()

      if (!clanId) {
          return m.reply(
              `🏰 *JOIN CLAN*\n\n` +
              `Masukkan ID clan!\n\n` +
              `Contoh: *.clanjoin clan_123456*\n` +
              `Cek ID: *.clanleaderboard*`
          )
      }

      if (user.clanId) {
          return m.reply(`❌ Kamu sudah punya clan\nKeluar dulu: *.clanleave*`)
      }

      if (!db.db.data.clans) db.db.data.clans = {}

      const clan = db.db.data.clans[clanId]
          || Object.values(db.db.data.clans).find(c => c.name.toLowerCase() === clanId.toLowerCase())
          || Object.values(db.db.data.clans).find(c => c.id.toLowerCase() === clanId.toLowerCase())
      if (!clan) return m.reply(`❌ Clan tidak ditemukan`)
      if (!clan.isOpen) return m.reply(`❌ *${clan.name}* sedang tertutup`)
      if (clan.members.length >= MAX_MEMBERS) return m.reply(`❌ *${clan.name}* sudah penuh (${MAX_MEMBERS}/${MAX_MEMBERS})`)

      clan.members.push(m.sender)
      db.setUser(m.sender, { clanId: clan.id })
      db.save()

      const emblem = clan.emblem || '🏰'

      await m.reply(
          `${emblem} *WELCOME!*\n\n` +
          `@${m.sender.split('@')[0]} bergabung ke *${clan.name}*\n\n` +
          `Leader: @${clan.leader.split('@')[0]}\n` +
          `Members: ${clan.members.length}/${MAX_MEMBERS}\n\n` +
          `Lihat info: *.claninfo*`,
          { mentions: [m.sender, clan.leader] }
      )
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'clan' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("clan/clanjoin", feature)

let handler = (m, ctx) => rbRun("clan/clanjoin", m, ctx)

handler.command = ['clanjoin']
handler.help = ['.clanjoin <clan_id>']
handler.tags = ['clan']
handler.description = 'Gabung ke clan'
handler.example = '.clanjoin clan_123456'

export default handler
