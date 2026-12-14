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
      name: 'clanmembers',
      alias: [],
      category: 'clan',
      description: 'Lihat daftar member clan',
      usage: '.clanmembers',
      example: '.clanmembers',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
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

      const emblem = clan.emblem || '🏰'
      const mentions = []

      const memberLines = clan.members.map((jid, i) => {
          const memberUser = db.getUser(jid)
          const isLeader = jid === clan.leader
          const level = memberUser?.rpg?.level || memberUser?.level || 1
          const koin = (memberUser?.koin || 0).toLocaleString('id-ID')
          mentions.push(jid)

          const role = isLeader ? '👑' : '•'
          return `${role} @${jid.split('@')[0]}  Lv.${level} · Rp ${koin}`
      })

      await m.reply(
          `${emblem} *${clan.name}* — Members\n\n` +
          memberLines.join('\n') +
          `\n\n${clan.members.length}/50 members`,
          { mentions }
      )
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'clan' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("clan/clanmembers", feature)

let handler = (m, ctx) => rbRun("clan/clanmembers", m, ctx)

handler.command = ['clanmembers']
handler.help = ['.clanmembers']
handler.tags = ['clan']
handler.description = 'Lihat daftar member clan'
handler.example = '.clanmembers'

export default handler
