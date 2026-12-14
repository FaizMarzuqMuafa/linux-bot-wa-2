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
import { calculateLevel, getRole } from '../../lib/features/games/rpg/rpg-system.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'exp',
      alias: [],
      category: 'user',
      description: 'Cek exp user',
      usage: '.exp [@user]',
      example: '.exp',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }

  function formatNumber(num) {
      if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B'
      if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
      if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }

  async function handler(m, { sock }) {
      const db = getDatabase()

      let targetJid = m.sender
      let targetName = m.pushName || 'Kamu'

      if (m.quoted) {
          targetJid = m.quoted.sender
          targetName = m.quoted.pushName || targetJid.split('@')[0]
      } else if (m.mentionedJid?.length) {
          targetJid = m.mentionedJid[0]
          targetName = targetJid.split('@')[0]
      }

      const user = db.getUser(targetJid) || db.setUser(targetJid)
      const expDisplay = formatNumber(user.exp || 0)
      const level = calculateLevel(user.exp || 0)
      const title = getRole(level)

      let text = `*〔 ⭐ EXP INFO 〕*\n\n`

  text += `*〔 👤 User 〕* ${targetName}\n`
  text += `*〔 ⭐ Exp 〕* ${expDisplay}\n`
  text += `*〔 🏆 Level 〕* ${level}\n`
  text += `*〔 🎖️ Title 〕* ${title}\n`

      await m.reply(text)
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/exp", feature)

let handler = (m, ctx) => rbRun("user/exp", m, ctx)

handler.command = ['exp']
handler.help = ['.exp [@user]']
handler.tags = ['user']
handler.description = 'Cek exp user'
handler.example = '.exp'

export default handler
