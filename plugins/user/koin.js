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
import config from '../../lib/features/games/rpg/rpg-system.js'
import { getDatabase } from '../../lib/features/games/rpg/rpg-system.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'koin',
      alias: [],
      category: 'user',
      description: 'Cek koin user',
      usage: '.koin [@user]',
      example: '.koin',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }

  function formatKoin(num) {
      if (num >= 1000000000000) return (num / 1000000000000).toFixed(2) + 'T'
      if (num >= 1000000000) return (num / 1000000000).toFixed(2) + 'B'
      if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M'
      if (num >= 1000) return (num / 1000).toFixed(2) + 'K'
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
      const koinDisplay = formatKoin(user.koin || 0)

      const isSelf = targetJid === m.sender

      let text = `*〔 💰 KOIN INFO 〕*\n\n`

  text += `*〔 👤 User 〕* ${targetName}\n`
  text += `*〔 💰 Koin 〕* ${koinDisplay}\n`
  const isOwner = config.isOwner(targetJid) ? 'Owner' : ''
  const isPremium = user.isPremium ? 'Premium' : 'Free'

  text += `*〔 💎 Status 〕* ${isOwner || isPremium}\n`

  if (isSelf) {
    text += `\n*〔 🛒 SHOP 〕*\n`
    text += `• \`.buyenergi <jml>\` (1 = 100 koin)\n`
    text += `• \`.buyfitur\` (1 = 3000 koin)\n`
    text += `\n_🎮 Main game untuk dapat koin!_`
  }

      await m.reply(text)
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/koin", feature)

let handler = (m, ctx) => rbRun("user/koin", m, ctx)

handler.command = ['koin']
handler.help = ['.koin [@user]']
handler.tags = ['user']
handler.description = 'Cek koin user'
handler.example = '.koin'

export default handler
