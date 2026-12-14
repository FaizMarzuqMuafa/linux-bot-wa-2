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
      name: 'buyfitur',
      alias: [],
      category: 'user',
      description: 'Beli fitur premium (1 fitur = 3000 koin)',
      usage: '.buyfitur [nama_fitur]',
      example: '.buyfitur',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }

  const PRICE_PER_FEATURE = 3000

  const PREMIUM_FEATURES = [
      { id: 'sticker', name: 'Sticker Unlimited', desc: 'Unlimited sticker commands' },
      { id: 'downloader', name: 'Downloader Pro', desc: 'Download tanpa limit' },
      { id: 'ai', name: 'AI Access', desc: 'Akses fitur AI premium' },
      { id: 'tools', name: 'Advanced Tools', desc: 'Tools eksklusif' },
      { id: 'game', name: 'Game Bonus', desc: '2x rewards game' }
  ]

  function formatNumber(num) {
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  }

  async function handler(m, { sock }) {
      const db = getDatabase()
      const user = db.getUser(m.sender) || db.setUser(m.sender)
      const featureName = m.args[0]?.toLowerCase()

      if (user.isPremium || config.isPremium(m.sender)) {
          return m.reply(
              `*ᴘʀᴇᴍɪᴜᴍ ᴜsᴇʀ*\n\n` +
              `> Kamu sudah premium!\n` +
              `> Semua fitur sudah ter-unlock!`
          )
      }

      if (!featureName) {
          const unlockedFeatures = user.unlockedFeatures || []

          let text = `╭━━━━━━━━━━━━━━━━━╮\n`
          text += `┃  🛒 *ʙᴜʏ ꜰɪᴛᴜʀ*\n`
          text += `╰━━━━━━━━━━━━━━━━━╯\n\n`

          text += `> Harga: *${formatNumber(PRICE_PER_FEATURE)}* bal/fitur\n`
          text += `> Koin: *${formatNumber(user.koin || 0)}*\n\n`

          text += `╭┈┈⬡「 📋 *ꜰɪᴛᴜʀ* 」\n`

          for (const feature of PREMIUM_FEATURES) {
              const isUnlocked = unlockedFeatures.includes(feature.id)
              const status = isUnlocked ? '✅' : '🔒'
              text += `┃ ${status} *${feature.name}*\n`
              text += `┃    _${feature.desc}_\n`
              text += `┃    ID: \`${feature.id}\`\n`
              text += `┃\n`
          }

          text += `╰┈┈┈┈┈┈┈┈⬡\n\n`
          text += `> Gunakan: \`.buyfitur <id>\`\n`
          text += `> Atau jadi *Premium* unlock semua!`

          await m.reply(text)
          return
      }

      const feature = PREMIUM_FEATURES.find(f => f.id === featureName)

      if (!feature) {
          return m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> Fitur \`${featureName}\` tidak ditemukan\n` +
              `> Ketik \`.buyfitur\` untuk lihat daftar`
          )
      }

      const unlockedFeatures = user.unlockedFeatures || []

      if (unlockedFeatures.includes(feature.id)) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Fitur \`${feature.name}\` sudah ter-unlock!`)
      }

      if ((user.koin || 0) < PRICE_PER_FEATURE) {
          return m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> Koin tidak cukup!\n` +
              `> Butuh: *${formatNumber(PRICE_PER_FEATURE)}*\n` +
              `> Kamu punya: *${formatNumber(user.koin || 0)}*`
          )
      }

      db.updateKoin(m.sender, -PRICE_PER_FEATURE)
      unlockedFeatures.push(feature.id)
      db.setUser(m.sender, { unlockedFeatures })

      const newKoin = db.getUser(m.sender).koin

      m.react('✅')

      await m.reply(
          `✅ *ꜰɪᴛᴜʀ ᴅɪ-ᴜɴʟᴏᴄᴋ*\n\n` +
          `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
          `┃ 🎁 ꜰɪᴛᴜʀ: *${feature.name}*\n` +
          `┃ 💵 ʜᴀʀɢᴀ: *-${formatNumber(PRICE_PER_FEATURE)}* bal\n` +
          `┃ 💰 sɪsᴀ: *${formatNumber(newKoin)}*\n` +
          `╰┈┈⬡\n\n` +
          `> _${feature.desc}_\n\n` +
          `> 💡 Tip: Jadi *Premium* untuk unlock SEMUA!`
      )
  }

  const rbPlugin = rpgPlugin(pluginConfig, handler, { tag: 'user' })
  rbPlugin.native = true
  return rbPlugin
}

rbRegister("user/buyfitur", feature)

let handler = (m, ctx) => rbRun("user/buyfitur", m, ctx)

handler.command = ['buyfitur']
handler.help = ['.buyfitur [nama_fitur]']
handler.tags = ['user']
handler.description = 'Beli fitur premium (1 fitur = 3000 koin)'
handler.example = '.buyfitur'

export default handler
