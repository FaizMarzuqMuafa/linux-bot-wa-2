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
import config from '../../lib/features/games/rpg/rpg-system.js'

const feature = async ({ rbG, rbLib }) => {
  const pluginConfig = {
      name: 'energi',
      alias: [],
      category: 'user',
      description: 'Cek energi user',
      usage: '.energi [@user]',
      example: '.energi',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }

  function formatNumber(num) {
      if (num === -1) return '∞ Unlimited'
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
      const isOwner = config.owner?.number?.includes(targetJid.replace(/[^0-9]/g, '')) || config.isOwner?.(targetJid)

      const dbToggle = db.setting('energi')
      const energiEnabled = dbToggle !== undefined ? dbToggle : (config.energi?.enabled !== false)

      let finalEnergi
      if (!energiEnabled || isOwner) {
          finalEnergi = -1
      } else if (user.isPremium) {
          finalEnergi = user.energi ?? config.energi?.premium ?? 100
      } else {
          finalEnergi = user.energi ?? config.energi?.default ?? 25
      }

      const isUnlimited = finalEnergi === -1
      const energiDisplay = formatNumber(finalEnergi)

      const isSelf = targetJid === m.sender

      let userStatus = 'Free'
      if (isOwner) userStatus = 'Owner'
      else if (user.isPremium) userStatus = 'Premium'
      if (!energiEnabled) userStatus += ' (Energi OFF)'

      let text = `*〔 ⚡ ENERGI INFO 〕*\n\n`

  text += `*〔 👤 User 〕* ${targetName}\n`
  text += `*〔 ⚡ Energi 〕* ${energiDisplay}\n`
  text += `*〔 💎 Status 〕* ${userStatus}\n\n`

      if (!energiEnabled) {
          text += `🔌 Sistem energi dinonaktifkan — semua command gratis`
      } else if (isSelf && !isUnlimited && finalEnergi < 10) {
          text += `⚠️ Energi hampir habis!\n`
          text += `Gunakan \`.buyenergi\` untuk beli`
      } else if (isUnlimited) {
          text += `Energi unlimited aktif!`
      }

      await m.reply(text)
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/energi", feature)

let handler = (m, ctx) => rbRun("user/energi", m, ctx)

handler.command = ['energi']
handler.help = ['.energi [@user]']
handler.tags = ['user']
handler.description = 'Cek energi user'
handler.example = '.energi'

export default handler
