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
      name: 'clankick',
      alias: [],
      category: 'clan',
      description: 'Kick member dari clan (leader only)',
      usage: '.clankick @user',
      example: '.clankick @user',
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
      if (!clan) return m.reply(`❌ Clan tidak ditemukan`)
      if (clan.leader !== m.sender) return m.reply(`❌ Hanya leader yang bisa kick`)

      const target = m.mentionedJid?.[0] || m.quoted?.sender
      if (!target) {
          return m.reply(
              `👢 *CLAN KICK*\n\n` +
              `Tag atau reply member yang mau dikeluarkan\n\n` +
              `Contoh: *.clankick @user*`
          )
      }

      if (target === m.sender) return m.reply(`❌ Tidak bisa kick diri sendiri`)
      if (!clan.members.includes(target)) return m.reply(`❌ User bukan member clan ini`)

      clan.members = clan.members.filter(jid => jid !== target)
      db.setUser(target, { clanId: null })
      db.save()

      const emblem = clan.emblem || '🏰'

      await m.reply(
          `${emblem} *KICKED*\n\n` +
          `@${target.split('@')[0]} dikeluarkan dari *${clan.name}*\n` +
          `Sisa members: ${clan.members.length}/50`,
          { mentions: [target] }
      )
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'clan' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("clan/clankick", feature)

let handler = (m, ctx) => rbRun("clan/clankick", m, ctx)

handler.command = ['clankick']
handler.help = ['.clankick @user']
handler.tags = ['clan']
handler.description = 'Kick member dari clan (leader only)'
handler.example = '.clankick @user'

export default handler
