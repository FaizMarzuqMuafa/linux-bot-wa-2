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
import { getDatabase } from '../../lib/features/games/rpg/rpg-system.js';

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'clanwarscore',
      alias: [],
      category: 'clan',
      description: 'Lihat skor clan war',
      usage: '.clanwarscore',
      example: '.clanwarscore',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }

  async function handler(m) {
      const db = getDatabase()
      const user = db.getUser(m.sender)

      if (!user.clanId) {
          return m.reply(`❌ Kamu belum punya clan!`)
      }

      const clan = db.db.data.clans[user.clanId]
      if (!clan) {
          return m.reply(`❌ Clan tidak ditemukan!`)
      }

      if (!db.db.data.activeWars) db.db.data.activeWars = {}

      let activeWar = null
      for (const war of Object.values(db.db.data.activeWars)) {
          if (war.attacker === clan.id || war.defender === clan.id) {
              activeWar = war
              break
          }
      }

      if (!activeWar) {
          return m.reply(`❌ Clanmu sedang tidak dalam perang!`)
      }

      const attackerClan = db.db.data.clans[activeWar.attacker]
      const defenderClan = db.db.data.clans[activeWar.defender]
      const timeLeft = Math.max(0, activeWar.endTime - Date.now())
      const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60))
      const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60))

      let txt = `⚔️ *ᴄʟᴀɴ ᴡᴀʀ ꜱᴄᴏʀᴇ*\n\n`
      txt += `╭┈┈⬡「 🏆 *ꜱᴄᴏʀᴇ* 」\n`
      txt += `┃ ⚔️ ${attackerClan.name}: *${activeWar.attackerScore} pts*\n`
      txt += `┃ 🛡️ ${defenderClan.name}: *${activeWar.defenderScore} pts*\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      txt += `╭┈┈⬡「 ⏰ *ᴛɪᴍᴇ ʟᴇꜰᴛ* 」\n`
      txt += `┃ ⏱️ ${hoursLeft} jam ${minutesLeft} menit\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`

      if (activeWar.attackerScore > activeWar.defenderScore) {
          txt += `> 🔥 *${attackerClan.name}* sedang unggul!`
      } else if (activeWar.defenderScore > activeWar.attackerScore) {
          txt += `> 🛡️ *${defenderClan.name}* sedang unggul!`
      } else {
          txt += `> ⚖️ Skor imbang! Ayo menangkan perang!`
      }

      await m.reply(txt)
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'clan' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("clan/clanwarscore", feature)

let handler = (m, ctx) => rbRun("clan/clanwarscore", m, ctx)

handler.command = ['clanwarscore']
handler.help = ['.clanwarscore']
handler.tags = ['clan']
handler.description = 'Lihat skor clan war'
handler.example = '.clanwarscore'

export default handler
